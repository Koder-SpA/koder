import { beforeEach, describe, expect, it, vi } from 'vitest'
import { create } from '../../src/commands/new.js'
import type { Command } from '../../src/lib/exec.js'
import { canGenerate, failingTasks, generate, inspect, rulesOf } from '../generate.js'
import { read, tempDir, tempProject, writeFiles } from '../helpers.js'

beforeEach(() => {
  vi.spyOn(process.stdout, 'write').mockReturnValue(true)
})

describe('detection', () => {
  it('finds a Go module and its commands', () => {
    expect(inspect({ 'go.mod': 'module x\n', '.golangci.yml': '' })).toEqual({
      id: 'go',
      commands: ['go mod download', 'golangci-lint run', 'go test ./...', 'go build ./...'],
    })
  })

  it('leaves a Next.js app with Go functions to Next.js', () => {
    expect(inspect({ 'go.mod': 'module x\n', 'package.json': '{"dependencies":{"next":"16"}}' }).id).toBe('nextjs')
  })
})

describe('koder new go', () => {
  const run = async ({ command, args, cwd }: Command): Promise<number> => {
    expect([command, ...args]).toEqual(['go', 'mod', 'init', 'my-tool'])
    writeFiles(cwd, { 'go.mod': 'module my-tool\n' })
    return 0
  }
  const base = { framework: 'golang', name: 'my-tool', yes: true, dryRun: false, skills: false, skipInstall: true, run, probe: () => 'go version go1.26.0 linux/amd64' }

  it('starts with the program of the official tutorial', async () => {
    const cwd = tempDir()
    await create({ ...base, cwd })
    expect(read(cwd, 'my-tool/main.go')).toContain('fmt.Println("Hello, World!")')
    expect(read(cwd, 'my-tool/AGENTS.md')).toContain('| Develop | `go run .` |')
  })

  it('writes nothing on a dry run', async () => {
    const cwd = tempProject()
    const never = vi.fn<(command: Command) => Promise<number>>()
    await create({ ...base, cwd, dryRun: true, run: never })
    expect(never).not.toHaveBeenCalled()
    expect(() => read(cwd, 'my-tool/main.go')).toThrow()
  })
})

describe.skipIf(!canGenerate('go'))('real Go', { timeout: 180_000 }, () => {
  it('creates a module that passes the commands that koder documents', async () => {
    const root = await generate('go', 'my-tool')
    expect(rulesOf(root)).toEqual(['skills/none', 'instructions/placeholder'])
    expect(await failingTasks(root, ['install', 'dev', 'lint', 'test', 'build'])).toEqual([])
  })
})
