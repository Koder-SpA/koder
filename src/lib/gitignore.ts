import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import ignore from 'ignore'

/** The line that ignores a path, and its file relative to the project. */
export type IgnoredBy = { pattern: string; file: string }

type Level = { dir: string; matcher: ReturnType<typeof ignore> }

function readLevel(dir: string): Level | null {
  const file = join(dir, '.gitignore')
  return existsSync(file) ? { dir, matcher: ignore().add(readFileSync(file, 'utf8')) } : null
}

const slashes = (path: string): string => path.split(sep).join('/')

/** Reads the .gitignore files from the root of the repository down to the folder of each path. */
export function readGitignore(root: string): (path: string) => IgnoredBy | null {
  const levels: Level[] = []
  const isRepo = (dir: string): boolean => existsSync(join(dir, '.git'))
  let top = root
  while (!isRepo(top) && dirname(top) !== top) top = dirname(top)
  if (!isRepo(top)) top = root
  for (let dir = root; ; dir = dirname(dir)) {
    const level = readLevel(dir)
    if (level) levels.push(level)
    if (dir === top) break
  }
  const nested = new Map<string, Level | null>()
  const inside = (path: string): Level[] =>
    path.split('/').slice(0, -1).flatMap((_, index, folders) => {
      const dir = join(root, ...folders.slice(0, index + 1))
      if (!nested.has(dir)) nested.set(dir, readLevel(dir))
      return nested.get(dir) ?? []
    }).reverse()
  return (path) => {
    // The closest .gitignore with an opinion wins, as in Git.
    for (const { dir, matcher } of [...inside(slashes(path)), ...levels]) {
      const result = matcher.test(slashes(relative(dir, join(root, path))))
      if (result.ignored) return { pattern: result.rule?.pattern ?? path, file: slashes(relative(root, join(dir, '.gitignore'))) }
      if (result.unignored) return null
    }
    return null
  }
}
