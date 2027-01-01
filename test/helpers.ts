import { closeSync, cpSync, existsSync, fstatSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, sep } from 'node:path'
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

const DEPENDENCIES = new Set(['node_modules', '.venv', 'vendor', '.gradle', '.git'])

function stamped(path: string): string {
  const file = openSync(path, 'r')
  try {
    return `${fstatSync(file).mtimeMs}\n${readFileSync(file, 'utf8')}`
  } finally {
    closeSync(file)
  }
}

/** Path to content and modification time, so a rewrite with equal bytes is also noticed. */
export function snapshot(root: string): Record<string, string> {
  const files: Record<string, string> = {}
  const visit = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name)
      // Installed dependencies are thousands of files that koder never touches.
      if (entry.isDirectory() && !DEPENDENCIES.has(entry.name)) visit(path)
      if (entry.isFile()) files[relative(root, path).split(sep).join('/')] = stamped(path)
    }
  }
  visit(root)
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
