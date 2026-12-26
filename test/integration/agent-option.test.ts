import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { koder, koderResult } from '../../scripts/generated.js'
import { snapshot, tempDir, tempProject } from '../helpers.js'

const project = (): string => tempProject({ 'package.json': '{"name":"my-app"}' })
const plan = (args: string[], cwd: string): string => /Agents\s+(.*)/.exec(koder(['add', '--dry-run', '--no-skills', ...args], cwd))?.[1] ?? ''

describe('--agent', () => {
  it.each([
    [['--agent', 'codex,claude-code']],
    [['--agent', 'codex', '--agent', 'claude-code']],
    [['--agent', 'codex', 'claude-code']],
    [['-a', 'codex', 'claude-code']],
    [['--agent=codex', 'claude-code']],
    [['--agent', 'codex,', 'claude-code']],
  ])('%j gives two agents', (args) => {
    expect(plan(args, project())).toBe('codex, claude-code')
  })

  it('still accepts the folder, before or after the agents', () => {
    const cwd = tempProject({ 'app/package.json': '{"name":"my-app"}' })
    expect(plan(['--agent', 'codex', 'claude-code', 'cursor', 'app'], cwd)).toBe('codex, claude-code, cursor')
    expect(plan(['app', '--agent', 'codex', 'claude-code'], cwd)).toBe('codex, claude-code')
    expect(plan(['--agent', 'codex', './app'], cwd)).toBe('codex')
  })

  it('stops when a word is also a folder, and writes nothing', () => {
    const cwd = project()
    mkdirSync(join(cwd, 'codex'))
    const before = snapshot(cwd)
    const { status, stderr } = koderResult(['add', '--yes', '--no-skills', '--agent', 'claude-code', 'codex'], cwd)
    expect(status).toBe(2)
    expect(stderr).toContain('"codex" after "--agent" can be an agent or a folder')
    expect(stderr).toContain('--agent claude-code,codex')
    expect(stderr).toContain('"./codex"')
    expect(snapshot(cwd)).toEqual(before)
  })

  it('explains an id that koder does not know', () => {
    const { status, stderr } = koderResult(['add', '--yes', '--agent', 'codex', 'windsurf'], project())
    expect(status).toBe(2)
    expect(stderr).toContain('"--agent codex,windsurf"')
  })

  it('does not take words that are not next to --agent', () => {
    const { status, stderr } = koderResult(['add', '--agent', 'codex', '--yes', 'claude-code'], project())
    expect(status).toBe(2)
    expect(stderr).toContain('claude-code does not exist')
  })

  it('works in koder new, and does not confuse an agent with the name of the project', () => {
    const cwd = tempDir()
    expect(koder(['new', 'nextjs', 'my-app', '--dry-run', '--no-skills', '--agent', 'codex', 'claude-code'], cwd)).toMatch(/codex, claude-code/)
    const { status, stderr } = koderResult(['new', 'nextjs', '--dry-run', '--agent', 'codex', 'claude-code'], cwd)
    expect(status).toBe(2)
    expect(stderr).toContain('can be an agent or the name of the project')
  })
})
