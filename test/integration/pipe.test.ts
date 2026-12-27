import { spawn } from 'node:child_process'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { packageRoot } from '../../src/lib/package-info.js'
import { read, tempProject } from '../helpers.js'

/** Runs the CLI and closes its output before it writes, as `head` does when it has enough. */
function runWithClosedPipe(args: string[], cwd: string): Promise<{ code: number | null; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ['--import', import.meta.resolve('tsx'), join(packageRoot(), 'src/cli.ts'), ...args], { cwd, stdio: ['ignore', 'pipe', 'pipe'] })
    child.stdout.destroy()
    let stderr = ''
    child.stderr.on('data', (chunk: Buffer) => void (stderr += String(chunk)))
    child.on('close', (code) => resolve({ code, stderr }))
  })
}

it.each([[['doctor']], [['mcp', 'list']], [['add', '--dry-run', '--no-skills']], [['--help']]])('%j ends quietly when its output is closed', async (args) => {
  expect(await runWithClosedPipe(args, tempProject({ 'package.json': '{}' }))).toEqual({ code: 0, stderr: '' })
})

it('finishes its work, and keeps its exit code', async () => {
  const root = tempProject({ 'package.json': '{}' })
  expect(await runWithClosedPipe(['add', '--yes', '--no-skills'], root)).toEqual({ code: 0, stderr: '' })
  expect(read(root, '.koder/harness.json')).toContain('"files"')
  expect((await runWithClosedPipe(['doctor', '--min-score', '100'], root)).code).toBe(1)
})
