import { chmodSync, existsSync, mkdirSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { KoderError } from './errors.js'
import { INTERRUPTED } from './exec.js'

/** Always the same name, so the next run replaces one that a crash left behind. */
export const temporaryName = (target: string): string => `${target}.koder-tmp`

/** Writes a file in one step: whoever reads it finds the old content or the new one, and never a part. */
export function writeFile(path: string, content: string): void {
  // Renaming over a link would replace the link, so the file behind it is the one that changes.
  const target = existsSync(path) ? realpathSync(path) : path
  const temporary = temporaryName(target)
  mkdirSync(dirname(target), { recursive: true })
  rmSync(temporary, { force: true })
  try {
    writeFileSync(temporary, content, { flag: 'wx' })
    if (existsSync(target)) chmodSync(temporary, statSync(target).mode)
    renameSync(temporary, target)
  } catch (error) {
    rmSync(temporary, { force: true })
    throw error
  }
}

const SIGNALS = ['SIGINT', 'SIGTERM', 'SIGHUP'] as const

/**
 * Runs writes that must all happen. Without a listener, a signal stops the process between two files. With one,
 * it waits until the writes, which are synchronous, are done. Then koder stops and says what it left.
 */
export async function finishWriting<T>(write: () => T): Promise<T> {
  let interrupted = false
  const interrupt = (): void => void (interrupted = true)
  for (const signal of SIGNALS) process.on(signal, interrupt)
  try {
    const result = write()
    // A signal that came during the writes is delivered when Node.js looks for events again.
    await new Promise((resolve) => setTimeout(resolve, 1))
    await new Promise((resolve) => setImmediate(resolve))
    if (interrupted) throw new KoderError('Interrupted. The files of the plan are complete, and nothing else ran.', INTERRUPTED)
    return result
  } finally {
    for (const signal of SIGNALS) process.off(signal, interrupt)
  }
}
