import { accessSync, constants, existsSync, lstatSync, realpathSync, statSync } from 'node:fs'
import { dirname, join, relative, isAbsolute, sep } from 'node:path'
import { KoderError } from './errors.js'

export function isInside(root: string, target: string): boolean {
  const rel = relative(root, target)
  return rel === '' || (rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel))
}

function isLink(path: string): boolean {
  try {
    return lstatSync(path).isSymbolicLink()
  } catch {
    // It does not exist, or something above it is a file.
    return false
  }
}

/** The path itself, or the closest folder above it that exists. */
function closest(target: string, path: string): string {
  let existing = target
  while (!existsSync(existing)) {
    if (isLink(existing)) throw new KoderError(`${path} goes through a broken symlink. Fix or remove it and try again.`)
    existing = dirname(existing)
  }
  return existing
}

/** Resolves a project path and refuses to follow a symlink out of the project. */
export function safePath(root: string, path: string): string {
  const target = join(root, path)
  const existing = closest(target, path)
  if (!isInside(root, target) || !isInside(realpathSync(root), realpathSync(existing))) {
    throw new KoderError(`${path} points outside the project, so koder will not write to it.`)
  }
  if (existing !== target && !statSync(existing).isDirectory()) {
    throw new KoderError(`${path} needs a folder, but ${relative(root, existing)} is a file. Rename or remove it and try again.`)
  }
  return target
}

/** Fails before the first write, so a folder without permission never leaves half of the files. */
export function checkWritable(root: string, paths: string[]): void {
  for (const path of paths) {
    try {
      const existing = closest(safePath(root, path), path)
      accessSync(existing, constants.W_OK)
      // A file is written next to the old one and then renamed, so its folder counts too.
      if (statSync(existing).isFile()) accessSync(dirname(realpathSync(existing)), constants.W_OK)
    } catch (error) {
      if (error instanceof KoderError) throw error
      throw new KoderError(`There is no permission to write ${path}. Nothing was changed.`)
    }
  }
}
