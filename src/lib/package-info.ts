import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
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
  JSON.parse(readFileSync(join(packageRoot(), 'package.json'), 'utf8')) as { version: string; engines: { node: string } }

export function koderVersion(): string {
  return readPackage().version
}

/** npm only warns about "engines", and the errors of `npx skills` in an old Node.js do not name the cause. */
export function nodeProblem(current = process.versions.node): string | null {
  const minimum = readPackage().engines.node.replace('>=', '')
  return current.localeCompare(minimum, 'en', { numeric: true }) < 0 ? `Node.js ${minimum} or newer is required, and this is ${current}. Get it from https://nodejs.org or with your version manager.` : null
}
