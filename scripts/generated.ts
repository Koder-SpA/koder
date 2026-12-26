import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { packageRoot } from '../src/lib/package-info.js'

/** Files that a script writes and nobody edits by hand. */
export type Generated = {
  /** The script of package.json that writes them. */
  command: string
  /** Path from the root of the repository to content. */
  files: Record<string, string>
  /** Folder that holds only generated files, so any other file in it is stale. */
  folder?: string
}

/** Paths that are missing, different or left over. */
export function staleFiles({ files, folder }: Generated, root = packageRoot()): string[] {
  const changed = Object.entries(files).filter(([path, content]) => !existsSync(join(root, path)) || readFileSync(join(root, path), 'utf8') !== content)
  const present = folder && existsSync(join(root, folder)) ? readdirSync(join(root, folder)).map((name) => `${folder}/${name}`) : []
  return [...changed.map(([path]) => path), ...present.filter((path) => !Object.hasOwn(files, path))]
}

/** Writes the files, or with `--check` fails when they are out of date. Does nothing when a test imports the script. */
export function runScript(moduleUrl: string, generate: () => Generated): void {
  if (!process.argv[1] || resolve(process.argv[1]) !== fileURLToPath(moduleUrl)) return
  const generated = generate()
  const stale = staleFiles(generated)
  if (stale.length === 0) return console.log('Up to date.')
  if (process.argv.includes('--check')) {
    console.error(`Out of date:\n${stale.map((path) => `  ${path}`).join('\n')}\nRun "pnpm ${generated.command}" and commit the result.`)
    process.exitCode = 1
    return
  }
  for (const path of stale) {
    const target = join(packageRoot(), path)
    const content = generated.files[path]
    if (content === undefined) rmSync(target, { recursive: true })
    else {
      mkdirSync(dirname(target), { recursive: true })
      writeFileSync(target, content)
    }
    console.log(`${content === undefined ? 'Removed' : 'Wrote'} ${path}`)
  }
}

const CLI = ['--import', import.meta.resolve('tsx'), join(packageRoot(), 'src/cli.ts')]
const env = { ...process.env, NO_COLOR: '1', FORCE_COLOR: undefined }

/** Output of the real CLI, run as a program from its source. Throws when it fails. */
export function koder(args: string[], cwd: string): string {
  return execFileSync(process.execPath, [...CLI, ...args], { cwd, encoding: 'utf8', env })
}

/** The same, for a command that is expected to fail. */
export function koderResult(args: string[], cwd: string): { status: number | null; stderr: string } {
  return spawnSync(process.execPath, [...CLI, ...args], { cwd, encoding: 'utf8', env })
}
