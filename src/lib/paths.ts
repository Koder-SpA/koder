import { existsSync, lstatSync, realpathSync } from 'node:fs'
import { dirname, join, relative, isAbsolute, sep } from 'node:path'
import { KoderError } from './errors.js'

export function isInside(root: string, target: string): boolean {
  const rel = relative(root, target)
  return rel === '' || (rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel))
}

function isLink(path: string): boolean {
  return lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink() ?? false
}

/** Resolves a project path and refuses to follow a symlink out of the project. */
export function safePath(root: string, path: string): string {
  const target = join(root, path)
  let existing = target
  while (!existsSync(existing)) {
    if (isLink(existing)) throw new KoderError(`${path} goes through a broken symlink. Fix or remove it and try again.`)
    existing = dirname(existing)
  }
  if (!isInside(root, target) || !isInside(realpathSync(root), realpathSync(existing))) {
    throw new KoderError(`${path} points outside the project, so koder will not write to it.`)
  }
  return target
}
