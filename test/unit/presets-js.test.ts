import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { create } from '../../src/commands/new.js'
import { diagnose } from '../../src/doctor/index.js'
import { skillsCommand } from '../../src/harness/skills.js'
import { formatCommand, type Command } from '../../src/lib/exec.js'
import { readProject, type PackageManager } from '../../src/lib/project.js'
import { detectPreset, findPreset } from '../../src/presets/index.js'
import { read, runAdd, tempDir, tempProject, writeFiles } from '../helpers.js'

const pkg = (names: string[], extra: Record<string, unknown> = {}): Record<string, string> => ({
  'package.json': JSON.stringify({ name: 'app', dependencies: Object.fromEntries(names.map((name) => [name, '*'])), ...extra }),
})
const detect = (files: Record<string, string>): string => detectPreset(readProject(tempProject(files))).id

const command = (id: string, packageManager: PackageManager, agents = ['claude-code']): string => {
  const commands = [findPreset(id)!.generator!({ name: 'app', cwd: '.', packageManager, skipInstall: true, agents })].flat()
  return commands.map(formatCommand).join('\n')
}

describe('detection', () => {
  it.each<[string, Record<string, string>]>([
    ['react', pkg(['react', 'react-dom', 'vite', '@vitejs/plugin-react'])],
    ['react', pkg(['react', 'react-dom', '@vitejs/plugin-react-swc'])],
    ['angular', pkg(['@angular/core'])],
    ['angular', { 'angular.json': '{}' }],
  ])('finds %s in %o', (id, files) => {
    expect(detect(files)).toBe(id)
  })

  it.each<[string, string, string[]]>([
    ['nextjs', 'Next.js with Vite for its tests', ['next', 'react', 'react-dom', 'vite', '@vitejs/plugin-react']],
    ['nestjs', 'NestJS that renders emails with React', ['@nestjs/core', 'react', 'react-dom', 'vite']],
    ['generic', 'React Router as a framework', ['react', 'react-dom', 'vite', '@react-router/dev']],
    ['generic', 'React without Vite', ['react', 'react-dom', 'webpack']],
    ['generic', 'a terminal app with React', ['react', 'ink', 'vite']],
    ['generic', 'Vue with Vite', ['vue', 'vite']],
    ['generic', 'only Vitest', ['vitest', 'vite']],
  ])('chooses %s for %s', (id, _, names) => {
    expect(detect(pkg(names))).toBe(id)
  })

  it('accepts common names', () => {
    expect(findPreset('vite')?.id).toBe('react')
    expect(findPreset('ng')?.id).toBe('angular')
  })
})

describe('Angular', () => {
  it('asks its CLI for one copy of the official rules', () => {
    expect(command('angular', 'npm', ['claude-code', 'codex', 'cursor'])).toContain('--ai-config open-ai-codex cursor --skip-install')
    expect(command('angular', 'npm', ['claude-code', 'gemini-cli'])).toContain('--ai-config claude-code gemini-cli --skip-install')
    expect(command('angular', 'npm', ['opencode'])).toContain('--ai-config none --skip-install')
  })

  it('adds a typecheck script only when its files exist', async () => {
    const files = { ...pkg(['@angular/core', 'typescript']), 'angular.json': '{}' }
    const workspace = tempProject(files)
    await runAdd(workspace)
    expect(JSON.parse(read(workspace, 'package.json')).scripts?.typecheck).toBeUndefined()
    expect(diagnose(workspace).findings.find(({ rule }) => rule === 'scripts/no-typecheck')?.fix).toContain('ngc --noEmit -p')

    const app = tempProject({ ...files, 'tsconfig.app.json': '{}', 'tsconfig.spec.json': '{}' })
    await runAdd(app)
    expect(JSON.parse(read(app, 'package.json')).scripts.typecheck).toMatch(/^ngc -p tsconfig\.app\.json/)
  })

  it('accepts its MCP server without a version, because the project pins the CLI', async () => {
    const rules = (root: string): string[] => diagnose(root).findings.map(({ rule }) => rule)
    const installed = tempProject(pkg(['@angular/core', '@angular/cli']))
    await runAdd(installed)
    expect(read(installed, '.mcp.json')).toContain('@angular/cli')
    expect(rules(installed)).not.toContain('mcp/unpinned')

    const missing = tempProject(pkg(['@angular/core']))
    await runAdd(missing)
    expect(rules(missing)).toContain('mcp/unpinned')
  })
})

describe('skills of other frameworks', () => {
  const skill = (name: string): Record<string, string> => ({ [`.claude/skills/${name}/SKILL.md`]: `---\nname: ${name}\ndescription: x\n---\n` })
  const unrelated = (files: Record<string, string>): number => diagnose(tempProject(files)).findings.filter(({ rule }) => rule === 'skills/unrelated').length

  it('does not report the React skills in Next.js', () => {
    expect(unrelated({ ...pkg(['next']), ...skill('vercel-react-best-practices'), ...skill('vercel-composition-patterns') })).toBe(0)
  })

  it('reports a NestJS skill in Angular', () => {
    expect(unrelated({ ...pkg(['@angular/core']), ...skill('nestjs-data') })).toBe(1)
  })
})

describe('a project that requires another package manager', () => {
  const files = pkg(['next'], { devEngines: { packageManager: { name: 'pnpm', version: '^11.0.0', onFail: 'download' } } })

  it('is documented with that one', () => {
    expect(readProject(tempProject(files)).packageManager).toBe('pnpm')
  })

  it('does not stop npx from installing the skills', () => {
    const args = (project: Record<string, string>): string[] => skillsCommand(readProject(tempProject(project)), findPreset('nextjs')!, ['codex'], null)!.args
    expect(args(files).slice(0, 3)).toEqual(['--yes', '--force', 'skills@1'])
    expect(args(pkg(['next']))).not.toContain('--force')
  })
})

describe('--install', () => {
  const start = async (options: { install?: boolean; skipInstall?: boolean }, code = 0): Promise<{ commands: string[]; root: string }> => {
    const cwd = tempDir()
    const root = join(cwd, 'web')
    const commands: string[] = []
    const run = async (item: Command): Promise<number> => {
      commands.push(formatCommand(item))
      if (item.command === 'npx') writeFiles(root, pkg(['react-dom', 'vite']))
      return item.command === 'pnpm' ? code : 0
    }
    const created = create({ cwd, framework: 'react', name: 'web', packageManager: 'pnpm', yes: true, dryRun: false, skills: false, skipInstall: false, run, ...options })
    if (code) await expect(created).rejects.toThrow(/harness are in place.*pnpm install/)
    else await created
    return { commands, root }
  }

  it('runs the install that create-vite leaves out, only when asked', async () => {
    expect((await start({})).commands).toHaveLength(1)
    expect((await start({ install: true })).commands[1]).toBe('pnpm install')
  })

  it('keeps the harness when the install fails', async () => {
    const { root } = await start({ install: true }, 1)
    expect(read(root, 'AGENTS.md')).toContain('koder:begin')
  })

  it('cannot be used with --skip-install', async () => {
    await expect(start({ install: true, skipInstall: true })).rejects.toThrow(/not both/)
  })
})

describe('package manager without a lockfile', () => {
  it('uses the one recorded by "koder new", until a lockfile says otherwise', async () => {
    const root = tempProject(pkg(['react-dom', 'vite'], { scripts: { dev: 'vite' } }))
    await runAdd(root, { packageManager: 'pnpm' })
    expect(read(root, 'AGENTS.md')).toContain('`pnpm install`')
    const agents = read(root, 'AGENTS.md')
    await runAdd(root)
    expect(read(root, 'AGENTS.md')).toBe(agents)
    expect(diagnose(root).findings.map(({ rule }) => rule)).not.toContain('harness/outdated')

    const locked = tempProject({ 'yarn.lock': '', '.koder/harness.json': '{"packageManager":"pnpm"}', 'package.json': '{}' })
    expect(readProject(locked).packageManager).toBe('yarn')
  })
})
