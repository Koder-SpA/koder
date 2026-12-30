import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { create } from '../../src/commands/new.js'
import { diagnose } from '../../src/doctor/index.js'
import { planSkills } from '../../src/harness/skills.js'
import { formatCommand, type Command } from '../../src/lib/exec.js'
import { checkScript, readProject, type PackageManager } from '../../src/lib/project.js'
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
    ['nuxt', pkg(['nuxt', 'vue'])],
    ['nuxt', { 'nuxt.config.ts': '' }],
    ['sveltekit', pkg(['@sveltejs/kit', 'svelte', 'vite'])],
    ['astro', pkg(['astro'])],
    ['astro', { 'astro.config.mjs': '' }],
    ['expo', pkg(['expo', 'react', 'react-dom', 'react-native'])],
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
    ['astro', 'Astro with React components', ['astro', 'react', 'react-dom', '@vitejs/plugin-react', 'vite']],
    ['generic', 'Svelte without SvelteKit', ['svelte', 'vite']],
    ['generic', 'React Native without Expo', ['react', 'react-native']],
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
  it.each([
    [['claude-code'], 'vscode'],
    [['gemini-cli'], 'vscode'],
    [['opencode'], 'vscode'],
    [['claude-code', 'opencode'], 'vscode'],
    [['claude-code', 'codex'], 'open-ai-codex'],
    [['claude-code', 'codex', 'cursor'], 'open-ai-codex cursor'],
  ])('asks its CLI for the official rules in AGENTS.md for %j', (agents, value) => {
    expect(command('angular', 'npm', agents)).toContain(`--ai-config ${value} --skip-install`)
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

describe('typecheck', () => {
  it.each([
    ['nuxt', 'nuxt', 'vue-tsc', 'nuxt typecheck'],
    ['astro', 'astro', '@astrojs/check', 'astro check'],
    ['sveltekit', '@sveltejs/kit', 'svelte-check', 'svelte-kit sync && svelte-check --tsconfig ./tsconfig.json'],
  ])('of %s is added only when its package is installed', async (_, framework, needed, script) => {
    const without = tempProject(pkg([framework, 'typescript']))
    await runAdd(without)
    expect(JSON.parse(read(without, 'package.json')).scripts?.typecheck).toBeUndefined()
    expect(diagnose(without).findings.find(({ rule }) => rule === 'scripts/no-typecheck')?.fix).toContain(needed)

    const ready = tempProject(pkg([framework, 'typescript', needed]))
    await runAdd(ready)
    expect(JSON.parse(read(ready, 'package.json')).scripts.typecheck).toBe(script)
  })

  it('can be a script called "check", if it checks types', () => {
    expect(checkScript({ check: 'svelte-kit sync && svelte-check' }, 'typecheck')).toBe('check')
    expect(checkScript({ check: 'biome check .' }, 'typecheck')).toBeNull()
  })
})

describe('Expo', () => {
  it('shows that telemetry is off', () => {
    expect(command('expo', 'npm')).toMatch(/^EXPO_NO_TELEMETRY=1 npx --yes create-expo-app@latest app /)
  })
})

describe('generators that install with whatever started them', () => {
  it.each<[PackageManager, string]>([
    ['npm', 'npx --yes create-astro@latest app'],
    ['pnpm', 'pnpm dlx create-astro@latest app'],
    ['yarn', 'yarn create astro app'],
    ['bun', 'bunx create-astro@latest app'],
  ])('run with %s', (packageManager, start) => {
    expect(command('astro', packageManager).startsWith(`${start} `)).toBe(true)
  })
})

describe('skills of other frameworks', () => {
  const skill = (name: string): Record<string, string> => ({ [`.claude/skills/${name}/SKILL.md`]: `---\nname: ${name}\ndescription: x\n---\n` })
  const unrelated = (files: Record<string, string>): number => diagnose(tempProject(files)).findings.filter(({ rule }) => rule === 'skills/unrelated').length

  it('does not report the React skills in Next.js', () => {
    expect(unrelated({ ...pkg(['next']), ...skill('vercel-react-best-practices'), ...skill('vercel-composition-patterns') })).toBe(0)
  })

  it('does not report React skills in Expo', () => {
    expect(unrelated({ ...pkg(['expo']), ...skill('vercel-react-native-skills'), ...skill('vercel-react-best-practices') })).toBe(0)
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
    const nextSkills = findPreset('nextjs')!.skills
    const args = (project: Record<string, string>): string[] => planSkills(readProject(tempProject(project)), nextSkills, nextSkills, ['codex'], null, ['next-dev-loop'])[0]!.command!.args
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

describe('the package manager of a workspace', () => {
  const inside = (files: Record<string, string>): string => readProject(join(tempProject({ 'apps/web/package.json': '{"name":"web"}', ...files }), 'apps/web')).packageManager

  it.each<[string, Record<string, string>, string]>([
    ['pnpm-workspace.yaml', { 'pnpm-workspace.yaml': 'packages: [apps/*]\n' }, 'pnpm'],
    ['the lockfile of the root', { 'package.json': '{"workspaces":["apps/*"]}', 'yarn.lock': '' }, 'yarn'],
    ['the packageManager field of the root', { 'package.json': '{"workspaces":["apps/*"],"packageManager":"bun@1.3.0"}' }, 'bun'],
    ['a lockfile in the same repository', { '.git/HEAD': '', 'pnpm-lock.yaml': '' }, 'pnpm'],
    ['its own lockfile first', { 'pnpm-workspace.yaml': '', 'apps/web/package-lock.json': '{}' }, 'npm'],
    ['nothing outside its repository', { 'pnpm-workspace.yaml': '', 'apps/web/.git/HEAD': '' }, 'npm'],
    ['nothing from a stray lockfile', { 'pnpm-lock.yaml': '' }, 'npm'],
  ])('comes from %s', (_, files, expected) => {
    expect(inside(files)).toBe(expected)
  })

  it('is the one in AGENTS.md', async () => {
    const root = tempProject({ 'package.json': '{"packageManager":"pnpm@11.9.0"}', 'pnpm-workspace.yaml': 'packages: [apps/*]\n', 'pnpm-lock.yaml': '', 'apps/web/package.json': '{"scripts":{"test":"vitest run"}}' })
    await runAdd(join(root, 'apps/web'))
    const text = read(root, 'apps/web/AGENTS.md')
    expect(text).toContain('| Install | `pnpm install` |')
    expect(text).toContain('Use pnpm only')
    expect(text).not.toContain('`npm install`')
  })
})
