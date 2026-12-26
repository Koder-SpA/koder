import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { diagnose, type Report } from '../../src/doctor/index.js'
import { presets } from '../../src/presets/index.js'
import { read, runAdd, snapshot, tempProject } from '../helpers.js'

let output = ''
beforeEach(() => {
  output = ''
  vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
    output += String(chunk)
    return true
  })
})

const LARAVEL = '/.codex\n/.cursor/\n/vendor\n'
const ignored = (root: string): Report['findings'] => diagnose(root).findings.filter(({ rule }) => rule === 'gitignore/harness')

describe('a .gitignore that hides the harness', () => {
  it('is reported by add and doctor, and its lines stay', async () => {
    const root = tempProject({ '.gitignore': LARAVEL })
    await runAdd(root, { agents: ['claude-code', 'codex', 'cursor'] })
    expect(output).toContain('Warning: The line "/.codex" in .gitignore makes Git ignore 5 harness files in .codex/')
    expect(output).toContain('The line "/.cursor/" in .gitignore')
    expect(read(root, '.gitignore').startsWith(LARAVEL)).toBe(true)
    expect(ignored(root).map(({ file, message }) => [file, /"(.*?)"/.exec(message)?.[1]])).toEqual([['.gitignore', '/.codex'], ['.gitignore', '/.cursor/']])
    const before = snapshot(root)
    await runAdd(root)
    expect(snapshot(root)).toEqual(before)
  })

  it('is reported on a dry run, which writes nothing', async () => {
    const root = tempProject({ '.gitignore': LARAVEL })
    const before = snapshot(root)
    await runAdd(root, { agents: ['codex'], dryRun: true })
    expect(output).toContain('Warning: The line "/.codex"')
    expect(snapshot(root)).toEqual(before)
  })

  it('names the .gitignore of a parent repository', async () => {
    const repo = tempProject({ '.gitignore': '.claude\n', 'apps/api/go.mod': 'module x\n' })
    mkdirSync(join(repo, '.git'))
    const root = join(repo, 'apps/api')
    await runAdd(root)
    expect(ignored(root).map(({ file }) => file)).toEqual(['../../.gitignore'])
  })

  it('says nothing about agents that the project does not use, or without the harness', async () => {
    const root = tempProject({ '.gitignore': LARAVEL })
    expect(ignored(root)).toEqual([])
    await runAdd(root)
    expect(output).not.toContain('Warning')
    expect(ignored(root)).toEqual([])
  })
})

/** Organizations of the frameworks and tools. A new entry must be the publisher of the framework or tool itself. */
const OFFICIAL: Record<string, string> = { nextjs: 'vercel', nestjs: 'nestjs', angular: 'angular', sveltekit: 'sveltejs', expo: 'expo', fastapi: 'fastapi', laravel: 'laravel', flutter: 'flutter', 'android-kotlin': 'android', 'kotlin-multiplatform': 'Kotlin', 'dotnet-maui': 'dotnet' }
const TOOLS: Record<string, string> = { 'microsoft/typescript-skills': 'typescript', 'microsoft/playwright-cli': '@playwright/test,playwright', 'nuxt/ui': '@nuxt/ui' }

it('installs skills only from the organization of each framework or tool', () => {
  const publishers = presets.flatMap(({ id, skills }) => skills.flatMap(({ source, needs, company }) => (needs || company ? [] : [[id, source.split('/')[0]]])))
  expect(Object.fromEntries(publishers)).toEqual(OFFICIAL)
  // The company that owns the framework, and only in that framework. The owner of koder decided each one.
  const companies = presets.flatMap(({ id, skills }) => skills.flatMap(({ source, company }) => (company ? [[id, source, company.name]] : [])))
  expect(companies).toEqual([['nextjs', 'vercel-labs/agent-skills', 'Vercel']])
  const tools = presets.flatMap(({ skills }) => skills.flatMap(({ source, needs }) => (needs ? [[source, needs.join()]] : [])))
  expect(Object.fromEntries(tools)).toEqual(TOOLS)
})

describe('skills/none', () => {
  const skillRules = (files: Record<string, string>): string[] =>
    diagnose(tempProject(files)).findings.map(({ rule }) => rule).filter((rule) => rule.startsWith('skills/'))

  it.each<[string, Record<string, string>]>([
    ['django', { 'manage.py': 'import django\n' }],
    ['go', { 'go.mod': 'module x\n' }],
    ['rails', { 'config/application.rb': '', Gemfile: 'gem "rails"\n' }],
    ['spring-boot', { 'pom.xml': '<groupId>org.springframework.boot</groupId>' }],
    ['generic', {}],
  ])('is not reported for %s, which has no official skill', (id, files) => {
    expect(diagnose(tempProject(files)).framework).toBe(id)
    expect(skillRules(files)).toEqual([])
  })

  it.each<[string, Record<string, string>]>([
    ['nextjs', { 'package.json': '{"dependencies":{"next":"16"}}' }],
    ['nestjs', { 'package.json': '{"dependencies":{"@nestjs/core":"12"}}' }],
    ['fastapi', { 'requirements.txt': 'fastapi\n' }],
    ['laravel', { artisan: '', 'composer.json': '{"require":{"laravel/framework":"^13"}}' }],
  ])('is reported for %s when its official skill is missing', (id, files) => {
    expect(diagnose(tempProject(files)).framework).toBe(id)
    expect(skillRules(files)).toEqual(['skills/none'])
    expect(skillRules({ ...files, '.agents/skills/mine/SKILL.md': '---\nname: mine\ndescription: Mine.\n---\n' })).toEqual(['skills/no-framework'])
  })
})
