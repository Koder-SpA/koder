import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { isObject, parseJsonc } from './json.js'

export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun'
export const PACKAGE_MANAGERS: PackageManager[] = ['npm', 'pnpm', 'yarn', 'bun']

export type Project = {
  root: string
  name: string
  hasPackageJson: boolean
  dependencies: Set<string>
  scripts: Record<string, string>
  packageManager: PackageManager
  /** npm refuses to run, even as `npx`, in a project whose `devEngines` names another package manager. */
  blocksNpm: boolean
  exists: (path: string) => boolean
  /** File content, or null when it is missing or is not a file. */
  read: (path: string) => string | null
  /** Sorted names in a folder, with a slash after each folder. Empty when it does not exist. */
  list: (path: string) => string[]
}

const TYPECHECK_NAMES = ['typecheck', 'type-check', 'check-types', 'types:check', 'tsc']

const LOCKFILES: [string, PackageManager][] = [
  ['pnpm-lock.yaml', 'pnpm'],
  ['yarn.lock', 'yarn'],
  ['bun.lock', 'bun'],
  ['bun.lockb', 'bun'],
  ['package-lock.json', 'npm'],
  ['npm-shrinkwrap.json', 'npm'],
]

const readObject = (path: string): Record<string, unknown> => {
  const value = statSync(path, { throwIfNoEntry: false })?.isFile() ? parseJsonc(readFileSync(path, 'utf8')).value : undefined
  return isObject(value) ? value : {}
}

/** What the files of one folder say, or undefined when they say nothing. */
function managerOf(folder: string, pkg: Record<string, unknown>): PackageManager | undefined {
  return declaredManager(pkg) ?? LOCKFILES.find(([file]) => existsSync(join(folder, file)))?.[1]
}

/**
 * The manager of the workspace that contains a package, which has no lockfile of its own. A folder above counts
 * when it declares a workspace or is in the same Git repository, so a stray lockfile in the home folder does not.
 */
function workspaceManager(root: string): PackageManager | undefined {
  let nearest: PackageManager | undefined
  for (let folder = root; ; folder = dirname(folder)) {
    if (folder !== root) {
      const pkg = readObject(join(folder, 'package.json'))
      const pnpm = existsSync(join(folder, 'pnpm-workspace.yaml'))
      const found = managerOf(folder, pkg) ?? (pnpm ? 'pnpm' : undefined)
      if (pnpm || pkg.workspaces !== undefined) return found ?? nearest
      nearest ??= found
    }
    if (existsSync(join(folder, '.git'))) return nearest
    if (dirname(folder) === folder) return undefined
  }
}

function detectPackageManager(root: string, pkg: Record<string, unknown>): PackageManager {
  // `koder new` records the choice, because a project without an install has no lockfile yet.
  const recorded = knownManager(readObject(join(root, '.koder/harness.json')).packageManager)
  return managerOf(root, pkg) ?? workspaceManager(root) ?? recorded ?? 'npm'
}

const knownManager = (name: unknown): PackageManager | undefined => PACKAGE_MANAGERS.find((manager) => manager === name)

/** `devEngines.packageManager` can be one entry or a list. */
function engineManagers(pkg: Record<string, unknown>): unknown[] {
  const engines = isObject(pkg.devEngines) ? pkg.devEngines.packageManager : undefined
  return [engines].flat().flatMap((engine) => (isObject(engine) ? [engine.name] : []))
}

function declaredManager(pkg: Record<string, unknown>): PackageManager | undefined {
  return knownManager(typeof pkg.packageManager === 'string' ? pkg.packageManager.split('@')[0] : engineManagers(pkg)[0])
}

export function readProject(path: string): Project {
  const root = resolve(path)
  const exists = (file: string): boolean => existsSync(join(root, file))
  const read = (file: string): string | null => {
    const target = join(root, file)
    return statSync(target, { throwIfNoEntry: false })?.isFile() ? readFileSync(target, 'utf8') : null
  }
  const list = (folder: string): string[] => {
    const target = join(root, folder)
    if (!statSync(target, { throwIfNoEntry: false })?.isDirectory()) return []
    return readdirSync(target, { withFileTypes: true }).map((entry) => (entry.isDirectory() ? `${entry.name}/` : entry.name)).sort()
  }
  const text = read('package.json')
  const parsed = text === null ? null : parseJsonc(text).value
  const pkg = isObject(parsed) ? parsed : {}
  const dependencies = [pkg.dependencies, pkg.devDependencies].flatMap((group) => (isObject(group) ? Object.keys(group) : []))
  const scripts = isObject(pkg.scripts)
    ? Object.fromEntries(Object.entries(pkg.scripts).filter((entry): entry is [string, string] => typeof entry[1] === 'string'))
    : {}
  const engines = engineManagers(pkg)
  return {
    root,
    name: typeof pkg.name === 'string' && pkg.name ? pkg.name : basename(root),
    hasPackageJson: text !== null,
    dependencies: new Set(dependencies),
    scripts,
    packageManager: detectPackageManager(root, pkg),
    blocksNpm: engines.length > 0 && !engines.includes('npm'),
    exists,
    read,
    list,
  }
}

/** Dependencies and build output: big, and never written by the team. */
const GENERATED_DIRS = new Set(['node_modules', 'build', 'dist', 'bin', 'obj', 'Pods', 'Carthage', 'DerivedData', 'vendor', 'target', 'coverage'])
const MAX_FOLDERS = 2000

/** Files whose name matches, up to `depth` folders below the root. Skips links, hidden folders and generated ones. */
export function findFiles(project: Project, name: RegExp, depth = 3): string[] {
  const found: string[] = []
  const pending: { folder: string; level: number }[] = [{ folder: '', level: 0 }]
  for (let index = 0; index < pending.length && index < MAX_FOLDERS; index++) {
    const { folder, level } = pending[index]!
    for (const entry of project.list(folder || '.')) {
      if (!entry.endsWith('/')) {
        if (name.test(entry)) found.push(`${folder}${entry}`)
      } else if (level < depth && !entry.startsWith('.') && !GENERATED_DIRS.has(entry.slice(0, -1))) {
        pending.push({ folder: `${folder}${entry}`, level: level + 1 })
      }
    }
  }
  return found
}

export type CheckKind = 'test' | 'lint' | 'typecheck'

/** Name of the script that runs a check, or null. The `npm init` placeholder is not a test. */
export function checkScript(scripts: Record<string, string>, kind: CheckKind): string | null {
  const names = kind === 'typecheck' ? TYPECHECK_NAMES : [kind]
  const found = names.find((name) => scripts[name] && !scripts[name].includes('no test specified'))
  if (found) return found
  // SvelteKit and Astro call it `check`, which in other projects can mean anything.
  return kind === 'typecheck' && /\b(svelte-check|astro check)\b/.test(scripts.check ?? '') ? 'check' : null
}

export function runScript(manager: PackageManager, script: string): string {
  if (manager === 'npm') return script === 'test' || script === 'start' ? `npm ${script}` : `npm run ${script}`
  return manager === 'bun' ? `bun run ${script}` : `${manager} ${script}`
}
