import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { delimiter, dirname, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Finds the package root from both `src/` (tests) and `dist/` (published CLI). */
export function packageRoot(): string {
  let dir = dirname(fileURLToPath(import.meta.url))
  while (!existsSync(join(dir, 'package.json'))) {
    const parent = dirname(dir)
    if (parent === dir) throw new Error('koder: could not locate its own package root')
    dir = parent
  }
  return dir
}

const readPackage = () =>
  JSON.parse(readFileSync(join(packageRoot(), 'package.json'), 'utf8')) as { name: string; version: string; engines: { node: string } }

export function koderVersion(): string {
  return readPackage().version
}

/** npm only warns about "engines", and the errors of `npx skills` in an old Node.js do not name the cause. */
export function nodeProblem(current = process.versions.node): string | null {
  const minimum = readPackage().engines.node.replace('>=', '')
  return current.localeCompare(minimum, 'en', { numeric: true }) < 0 ? `Node.js ${minimum} or newer is required, and this is ${current}. Get it from https://nodejs.org or with your version manager.` : null
}

export type Launch = { script: string; path: string }

/** Folders where npx, pnpm dlx, yarn dlx and bunx keep a package for one run. */
const ONE_RUN = /[\\/](?:_npx|dlx(?:-[^\\/]*)?|bunx-[^\\/]*)[\\/]/

/** True when the person can type `koder` in this terminal: it is installed, and in a folder of the PATH that npx did not add. */
export function isInstalled({ script, path }: Launch): boolean {
  if (!script || !existsSync(script)) return false
  const { name } = readPackage()
  const places = [script, realpathSync(script)]
  if (places.some((place) => ONE_RUN.test(place)) || !places.some((place) => place.includes(`${sep}node_modules${sep}${name}${sep}`))) return false
  return path
    .split(delimiter)
    .filter((folder) => folder && !/[\\/]node_modules[\\/]\.bin[\\/]?$/.test(folder))
    .some((folder) => ['koder', 'koder.cmd'].some((file) => existsSync(join(folder, file))))
}

/** How to run a command of koder, in the form that works for the person who reads it: `koder add` or `npx koder-cli add`. */
export function koderCommand(args = '', launch: Launch = { script: process.argv[1] ?? '', path: process.env.PATH ?? '' }): string {
  return `${isInstalled(launch) ? 'koder' : `npx ${readPackage().name}`} ${args}`.trim()
}
