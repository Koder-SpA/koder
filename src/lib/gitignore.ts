import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import ignore from 'ignore'

/** The line that ignores a path, and its file relative to the project. */
export type IgnoredBy = { pattern: string; file: string }

const slashes = (path: string): string => path.split(sep).join('/')

/** Reads the .gitignore files from the project up to the root of the repository. */
export function readGitignore(root: string): (path: string) => IgnoredBy | null {
  const levels: { dir: string; matcher: ReturnType<typeof ignore> }[] = []
  const isRepo = (dir: string): boolean => existsSync(join(dir, '.git'))
  let top = root
  while (!isRepo(top) && dirname(top) !== top) top = dirname(top)
  if (!isRepo(top)) top = root
  for (let dir = root; ; dir = dirname(dir)) {
    const file = join(dir, '.gitignore')
    if (existsSync(file)) levels.push({ dir, matcher: ignore().add(readFileSync(file, 'utf8')) })
    if (dir === top) break
  }
  return (path) => {
    // The closest .gitignore with an opinion wins, as in Git.
    for (const { dir, matcher } of levels) {
      const result = matcher.test(slashes(relative(dir, join(root, path))))
      if (result.ignored) return { pattern: result.rule?.pattern ?? path, file: slashes(relative(root, join(dir, '.gitignore'))) }
      if (result.unignored) return null
    }
    return null
  }
}
