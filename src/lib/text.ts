import { createHash } from 'node:crypto'

/** Line endings are ignored when comparing, so Git's autocrlf never looks like an edit. */
export function normalize(text: string): string {
  return text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
}

export function hash(text: string): string {
  return createHash('sha256').update(normalize(text)).digest('hex').slice(0, 16)
}

/** Rewrites `text` with the line endings already used by `like`. */
export function matchEol(text: string, like: string): string {
  const lf = normalize(text)
  return like.includes('\r\n') ? lf.replace(/\n/g, '\r\n') : lf
}

/** Removes the HTML comments of a Markdown text. Removing one can join the two halves of another, so it repeats until none is left. */
export function withoutComments(text: string): string {
  let before: string
  let after = text
  do {
    before = after
    after = before.replace(/<!--[\s\S]*?-->/g, '')
  } while (after !== before)
  return after
}

/** Replaces control characters, so a scanned project cannot send escape codes to the terminal. */
export function printable(text: string): string {
  // oxlint-disable-next-line no-control-regex
  return text.replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ')
}
