import { closeSync, constants, fstatSync, openSync, readFileSync } from 'node:fs'

/** What opening a path answers when there is no file there: nothing, a file in place of a folder, a folder or a socket. */
const NOT_A_FILE = new Set(['ENOENT', 'ENOTDIR', 'EISDIR', 'ENXIO', 'EOPNOTSUPP'])

/** Windows does not have this flag. Elsewhere, opening a named pipe without it waits for somebody to write. */
const READ = constants.O_RDONLY | (constants.O_NONBLOCK ?? 0)

/**
 * Content of a file, or null when it is missing, is not a file or is bigger than the limit.
 * It opens the path only once, so what it checks is always what it reads.
 */
export function readTextFile(path: string, maxBytes = Infinity): string | null {
  let file: number
  try {
    file = openSync(path, READ)
  } catch (error) {
    if (NOT_A_FILE.has((error as NodeJS.ErrnoException).code ?? '')) return null
    throw error
  }
  try {
    const stat = fstatSync(file)
    return stat.isFile() && stat.size <= maxBytes ? readFileSync(file, 'utf8') : null
  } finally {
    closeSync(file)
  }
}
