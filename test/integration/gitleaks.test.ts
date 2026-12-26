import { execFileSync, spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { packageRoot } from '../../src/lib/package-info.js'
import { tempProject, writeFiles } from '../helpers.js'

// Built at run time so that secret scanners do not flag this file.
const TOKEN = ['ghp', 'aB3dE5fG7hJ9kL2mN4pQ6rS8tU1vW3xY5zA7'].join('_')
const HASH = ['3a9f0c7e', '5b12d864'].join('')

function gitleaks(...args: string[]): { status: number | null; output: string } {
  const { status, stdout, stderr } = spawnSync(join(packageRoot(), 'scripts/gitleaks.sh'), args, { encoding: 'utf8' })
  return { status, output: stdout + stderr }
}
const scan = (files: Record<string, string>) => gitleaks('dir', tempProject(files))

// It downloads the program the first time.
describe.skipIf(process.env.KODER_OFFLINE || process.platform === 'win32')('scripts/gitleaks.sh', () => {
  it('finds nothing in the history of this repository', () => {
    expect(gitleaks()).toMatchObject({ status: 0, output: expect.stringContaining('no leaks found') })
  }, 60_000)

  it('fails when a commit has a credential, even if a later one removes it', () => {
    const root = tempProject({ 'config.ts': `export const token = '${TOKEN}'\n` })
    const git = (...args: string[]) => execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd: root })
    git('init', '-q')
    git('add', '-A')
    git('commit', '-qm', 'one')
    writeFiles(root, { 'config.ts': 'export const token = process.env.TOKEN\n' })
    git('commit', '-qam', 'two')
    const { status, output } = gitleaks('git', root)
    expect(status).toBe(1)
    expect(output).toContain('github-pat')
    expect(output).not.toContain(TOKEN)
  }, 60_000)

  it('allows only short hashes, and only in the files that have them', () => {
    const line = `{ "api_key": "${HASH}" }\n`
    expect(scan({ '.koder/harness.json': line }).status).toBe(0)
    expect(scan({ 'config.json': line }).status).toBe(1)
    expect(scan({ '.koder/harness.json': `{ "api_key": "${TOKEN}" }\n` }).status).toBe(1)
  }, 60_000)
})
