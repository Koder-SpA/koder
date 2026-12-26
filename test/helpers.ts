import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { add, type AddOptions } from '../src/commands/add.js'

export function tempDir(): string {
  return mkdtempSync(join(tmpdir(), 'koder-test-'))
}

export function tempProject(files: Record<string, string> = {}): string {
  const root = tempDir()
  writeFiles(root, files)
  return root
}

export function writeFiles(root: string, files: Record<string, string>): void {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), content)
  }
}

export const read = (root: string, path: string): string => readFileSync(join(root, path), 'utf8')

/** Path to content and modification time, so a rewrite with equal bytes is also noticed. */
export function snapshot(root: string): Record<string, string> {
  const files: Record<string, string> = {}
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue
    const path = join(entry.parentPath, entry.name)
    if (path.includes('node_modules') || path.includes(`${root}/.git/`)) continue
    files[relative(root, path)] = `${statSync(path).mtimeMs}\n${readFileSync(path, 'utf8')}`
  }
  return files
}

/** Runs `koder add` without a terminal and without the network. */
export function runAdd(path: string, options: Partial<AddOptions> = {}): Promise<void> {
  return add({ path, yes: true, dryRun: false, skills: false, ...options })
}

/** Stands in for `npx skills add`: creates the folders the real CLI creates. */
export function fakeSkills(root: string, args: string[]): void {
  const list = (flag: string): string[] => {
    const rest = args.slice(args.indexOf(flag) + 1)
    return rest.slice(0, rest.findIndex((arg) => arg.startsWith('--')))
  }
  for (const name of list('--skill')) {
    const shared = join(root, '.agents/skills', name)
    writeFiles(shared, { 'SKILL.md': `---\nname: ${name}\ndescription: Official skill.\n---\n\nText\n` })
    if (list('--agent').includes('claude-code') && !existsSync(join(root, '.claude/skills', name))) {
      cpSync(shared, join(root, '.claude/skills', name), { recursive: true })
    }
  }
}
