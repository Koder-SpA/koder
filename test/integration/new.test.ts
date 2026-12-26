import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { create } from '../../src/commands/new.js'
import type { Command } from '../../src/lib/exec.js'
import { INTERRUPTED, runCommand } from '../../src/lib/exec.js'
import { read, runAdd, snapshot, tempDir, tempProject, writeFiles } from '../helpers.js'

const base = { yes: true, dryRun: false, skills: false, skipInstall: true }

beforeEach(() => {
  vi.spyOn(process.stdout, 'write').mockReturnValue(true)
})

// These run the real generators, so they need the network. Set KODER_OFFLINE=1 to skip them.
describe.skipIf(process.env.KODER_OFFLINE).concurrent('official generators', { timeout: 120_000 }, () => {
  it('creates a Next.js project and keeps the official agent rules', async () => {
    const cwd = tempDir()
    await create({ ...base, cwd, framework: 'nextjs', name: 'web', packageManager: 'npm', agents: ['claude-code', 'codex'], run: runCommand })
    const root = join(cwd, 'web')
    const agents = read(root, 'AGENTS.md')
    expect(agents).toContain('BEGIN:nextjs-agent-rules')
    expect(agents).toContain('koder:begin')
    expect(agents).toContain('koder:todo')
    expect(read(root, 'CLAUDE.md')).toContain('@AGENTS.md')
    expect(existsSync(join(root, 'DESIGN.md'))).toBe(true)
    expect(existsSync(join(root, '.codex/agents/reviewer.toml'))).toBe(true)
    const before = snapshot(root)
    await runAdd(root)
    expect(snapshot(root)).toEqual(before)
  })

  it('creates a NestJS project and keeps the official agent rules', async () => {
    const cwd = tempDir()
    await create({ ...base, cwd, framework: 'nestjs', name: 'api', packageManager: 'npm', agents: ['claude-code', 'opencode'], run: runCommand })
    const root = join(cwd, 'api')
    const agents = read(root, 'AGENTS.md')
    expect(agents).toContain('## NestJS')
    expect(agents).toContain('koder:begin')
    expect(read(root, 'CLAUDE.md').match(/@AGENTS\.md/g)).toHaveLength(1)
    expect(existsSync(join(root, 'DESIGN.md'))).toBe(false)
    expect(JSON.parse(read(root, 'package.json')).scripts.typecheck).toBe('tsc --noEmit')
    const before = snapshot(root)
    await runAdd(root)
    expect(snapshot(root)).toEqual(before)
  })
})

describe('koder new', () => {
  it('stops when the generator fails', async () => {
    const run = async (): Promise<number> => 1
    await expect(create({ ...base, cwd: tempDir(), framework: 'nextjs', name: 'web', run })).rejects.toThrow(/generator failed/)
  })

  it('says when a stopped generator left files, and keeps the exit code of Ctrl+C', async () => {
    const cwd = tempDir()
    const run = async (): Promise<number> => {
      writeFiles(cwd, { 'web/package.json': '{}' })
      return INTERRUPTED
    }
    await expect(create({ ...base, cwd, framework: 'nextjs', name: 'web', run })).rejects.toMatchObject({
      exitCode: 130,
      message: expect.stringContaining('The folder web can be incomplete, so remove it before you try again.'),
    })
  })

  it('refuses the name of a file', async () => {
    const cwd = tempProject({ web: '' })
    await expect(create({ ...base, cwd, framework: 'nextjs', name: 'web' })).rejects.toThrow('web already exists and is not a folder')
  })

  it('refuses names that are unsafe or already used', async () => {
    const run = vi.fn<(command: Command) => Promise<number>>()
    const cwd = tempProject()
    writeFiles(cwd, { 'used/file': '' })
    for (const name of ['--help', '../x', 'a b', 'used']) {
      await expect(create({ ...base, cwd, framework: 'nextjs', name, run })).rejects.toThrow()
    }
    expect(run).not.toHaveBeenCalled()
  })

  it('runs nothing on a dry run', async () => {
    const run = vi.fn<(command: Command) => Promise<number>>()
    await create({ ...base, dryRun: true, cwd: tempDir(), framework: 'nest', name: 'api', run })
    expect(run).not.toHaveBeenCalled()
  })
})
