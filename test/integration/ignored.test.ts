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

/** Organizations of the frameworks. A new entry must be the publisher of the framework itself. */
const OFFICIAL: Record<string, string> = { nextjs: 'vercel', nestjs: 'nestjs', fastapi: 'fastapi', laravel: 'laravel' }

it('installs skills only from the organization of each framework', () => {
  const publishers = presets.flatMap(({ id, skills }) => (skills ? [[id, skills.source.split('/')[0]]] : []))
  expect(Object.fromEntries(publishers)).toEqual(OFFICIAL)
})
