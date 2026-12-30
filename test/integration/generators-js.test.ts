import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { create } from '../../src/commands/new.js'
import { diagnose } from '../../src/doctor/index.js'
import { readProject } from '../../src/lib/project.js'
import { detectPreset } from '../../src/presets/index.js'
import { read, runAdd, snapshot, tempDir } from '../helpers.js'

type Case = {
  framework: string
  agents: string[]
  scripts: Record<string, string>
  /** Text of the generator that must survive in AGENTS.md. */
  official?: string
}

const CASES: Case[] = [
  { framework: 'react', agents: ['claude-code', 'codex'], scripts: { typecheck: 'tsc -b --noEmit', lint: 'oxlint' } },
  {
    framework: 'angular',
    agents: ['claude-code', 'opencode'],
    scripts: { typecheck: 'ngc -p tsconfig.app.json --noEmit && ngc -p tsconfig.spec.json --noEmit', test: 'ng test' },
    official: '## Angular Best Practices',
  },
  { framework: 'nuxt', agents: ['claude-code', 'codex'], scripts: { dev: 'nuxt dev', build: 'nuxt build' } },
  { framework: 'sveltekit', agents: ['claude-code', 'codex'], scripts: { lint: 'eslint .', check: 'svelte-kit sync && svelte-check --tsconfig ./tsconfig.json' } },
  { framework: 'astro', agents: ['claude-code', 'codex'], scripts: { build: 'astro build' }, official: 'astro dev --background' },
  {
    framework: 'expo',
    agents: ['claude-code', 'codex'],
    scripts: { typecheck: 'expo customize tsconfig.json && tsc --noEmit', lint: 'expo lint' },
    official: 'Expo has changed',
  },
]

beforeEach(() => {
  vi.spyOn(process.stdout, 'write').mockReturnValue(true)
})

// These run the real generators, so they need the network. Set KODER_OFFLINE=1 to skip them.
describe.skipIf(process.env.KODER_OFFLINE).concurrent('official generators of the JavaScript frameworks', { timeout: 120_000 }, () => {
  it.each(CASES)('creates a $framework project', async ({ framework, agents, scripts, official }) => {
    const cwd = tempDir()
    await create({ cwd, framework, name: 'web', agents, packageManager: 'pnpm', yes: true, dryRun: false, skills: false, skipInstall: true })
    const root = join(cwd, 'web')
    expect(detectPreset(readProject(root)).id).toBe(framework)
    expect(JSON.parse(read(root, 'package.json')).scripts).toMatchObject(scripts)

    const instructions = read(root, 'AGENTS.md')
    expect(instructions).toContain('koder:begin')
    expect(instructions).toContain('`pnpm install`')
    if (official) {
      expect(instructions).toContain(official)
      // Claude Code imports AGENTS.md, so a second copy would be loaded twice.
      expect(read(root, 'CLAUDE.md')).not.toContain(official)
    }
    expect(read(root, 'CLAUDE.md')).toContain('@AGENTS.md')
    expect(existsSync(join(root, 'DESIGN.md'))).toBe(true)

    const errors = diagnose(root).findings.filter(({ severity, rule }) => severity === 'error' || rule === 'mcp/unpinned')
    expect(errors).toEqual([])
    // The generator leaves nothing of an agent that nobody chose.
    expect(diagnose(root).agents.sort()).toEqual([...agents].sort())
    const before = snapshot(root)
    await runAdd(root)
    expect(snapshot(root)).toEqual(before)
  })
})
