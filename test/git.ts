import { execFileSync } from 'node:child_process'
import { tempDir, writeFiles } from './helpers.js'

/** Git without the settings of this computer. */
export const GIT = { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' }
export const git = (cwd: string, args: string[], env: Record<string, string> = {}): string =>
  execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, ...GIT, ...env } }).trim()

export function commit(repo: string, email: string, file: string, ...extra: string[]): string {
  writeFiles(repo, { [file]: `${email} ${file}\n` })
  git(repo, ['add', '-A'])
  git(repo, ['-c', 'user.name=Test', '-c', `user.email=${email}`, 'commit', '-qm', `add ${file}`, ...extra])
  return git(repo, ['rev-parse', 'HEAD'])
}

export function gitRepo(email = 'first@example.com'): string {
  const repo = tempDir()
  git(repo, ['init', '-qb', 'main'])
  commit(repo, email, 'README')
  return repo
}
