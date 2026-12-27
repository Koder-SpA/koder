import { chmodSync, lstatSync, mkdirSync, readdirSync, statSync, symlinkSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { packageRoot } from '../../src/lib/package-info.js'
import { temporaryName, writeFile } from '../../src/lib/write.js'
import { read, runAdd, snapshot, tempProject, writeFiles } from '../helpers.js'

beforeEach(() => {
  vi.spyOn(process.stdout, 'write').mockReturnValue(true)
})

/** Paths to content, without the modification times. */
const contents = (root: string): Record<string, string> => Object.fromEntries(Object.entries(snapshot(root)).map(([path, value]) => [path, value.slice(value.indexOf('\n') + 1)]))

describe('writing a file', () => {
  it('replaces it in one step, and keeps its permissions and its link', () => {
    const root = tempProject({ 'real.md': 'old' })
    chmodSync(join(root, 'real.md'), 0o640)
    symlinkSync('real.md', join(root, 'link.md'))
    const { ino } = statSync(join(root, 'real.md'))
    writeFile(join(root, 'link.md'), 'new')
    expect(lstatSync(join(root, 'link.md')).isSymbolicLink()).toBe(true)
    expect(read(root, 'real.md')).toBe('new')
    // Another inode: the old file was never open for writing, so it could not be left empty.
    expect(statSync(join(root, 'real.md')).ino).not.toBe(ino)
    if (process.platform !== 'win32') expect(statSync(join(root, 'real.md')).mode & 0o777).toBe(0o640)
    expect(readdirSync(root).sort()).toEqual(['link.md', 'real.md'])
  })

  it('leaves the old file and no temporary one when it fails', () => {
    const root = tempProject()
    mkdirSync(join(root, 'folder/inside'), { recursive: true })
    expect(() => writeFile(join(root, 'folder'), 'new')).toThrow()
    expect(readdirSync(root)).toEqual(['folder'])
  })
})

// Windows has no signals that a process can send to itself and survive.
it.skipIf(process.platform === 'win32').each(['SIGINT', 'SIGTERM'])('finishes the files of the plan when %s comes during the first one', async (signal) => {
  const root = tempProject({ 'package.json': '{"name":"my-app"}' })
  // The real CLI, which sends the signal to itself when it starts to write.
  const script = `
    import fs from 'node:fs'
    import { syncBuiltinESMExports } from 'node:module'
    const rename = fs.renameSync
    let sent = false
    fs.renameSync = (...args) => { if (!sent) { sent = true; process.kill(process.pid, '${signal}') } return rename(...args) }
    syncBuiltinESMExports()`
  const { status, stderr } = spawnSync(
    process.execPath,
    ['--import', `data:text/javascript,${encodeURIComponent(script)}`, '--import', import.meta.resolve('tsx'), join(packageRoot(), 'src/cli.ts'), 'add', '--yes', '--no-skills'],
    { cwd: root, encoding: 'utf8' },
  )
  expect(stderr).toContain('Interrupted. The files of the plan are complete')
  expect(status).toBe(130)

  const complete = tempProject({ 'package.json': '{"name":"my-app"}' })
  await runAdd(complete)
  expect(contents(root)).toEqual(contents(complete))
})

it('repairs what an interrupted version left: some files, empty ones and a temporary one', async () => {
  const complete = tempProject({ 'package.json': '{"name":"my-app","dependencies":{"next":"16"}}' })
  await runAdd(complete)
  const all = contents(complete)
  const root = tempProject({ 'package.json': all['package.json']!, 'AGENTS.md': '', 'DESIGN.md': '', '.mcp.json': '', '.claude/agents/leader.md': '', '.claude/agents/reviewer.md': all['.claude/agents/reviewer.md']! })
  writeFiles(root, { [temporaryName('.claude/agents/implementer.md')]: 'half' })
  await runAdd(root)
  expect(contents(root)).toEqual(all)
})
