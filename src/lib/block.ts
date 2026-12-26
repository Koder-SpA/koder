import { KoderError } from './errors.js'
import { matchEol, normalize } from './text.js'

export type BlockStyle = 'markdown' | 'hash'

const MARKERS: Record<BlockStyle, { begin: string; end: string }> = {
  markdown: { begin: '<!-- koder:begin -->', end: '<!-- koder:end -->' },
  hash: { begin: '# koder:begin', end: '# koder:end' },
}

/** Returns the offsets of the marker lines, ignoring markers quoted inside other text. */
function locate(text: string, style: BlockStyle, file: string): { start: number; end: number } | null {
  const { begin, end } = MARKERS[style]
  const begins: number[] = []
  const ends: number[] = []
  let offset = 0
  for (const line of text.split('\n')) {
    if (line.trim() === begin) begins.push(offset)
    if (line.trim() === end) ends.push(offset + line.length)
    offset += line.length + 1
  }
  if (begins.length === 0 && ends.length === 0) return null
  if (begins.length !== 1 || ends.length !== 1 || begins[0]! > ends[0]!) {
    throw new KoderError(`${file} has broken koder markers. Keep exactly one "${begin}" followed by one "${end}", or remove both.`)
  }
  return { start: begins[0]!, end: ends[0]! }
}

/** Content between the markers, or null when the file has no managed block. */
export function readBlock(text: string, style: BlockStyle, file: string): string | null {
  const normalized = normalize(text)
  const found = locate(normalized, style, file)
  if (!found) return null
  const lines = normalized.slice(found.start, found.end).split('\n')
  return lines.slice(1, -1).join('\n').trim()
}

/** Text outside the managed block: the part that belongs to the user. */
export function withoutBlock(text: string, style: BlockStyle, file: string): string {
  const normalized = normalize(text)
  const found = locate(normalized, style, file)
  return found ? normalized.slice(0, found.start) + normalized.slice(found.end) : normalized
}

/** Replaces the managed block, or appends it. Text outside the markers is preserved. */
export function writeBlock(text: string, content: string, style: BlockStyle, file: string): string {
  const { begin, end } = MARKERS[style]
  const block = `${begin}\n${content.trim()}\n${end}`
  const normalized = normalize(text)
  const found = locate(normalized, style, file)
  let next: string
  if (found) {
    next = normalized.slice(0, found.start) + block + normalized.slice(found.end)
  } else if (normalized.trim() === '') {
    next = `${block}\n`
  } else {
    next = `${normalized.replace(/\n*$/, '')}\n\n${block}\n`
  }
  return matchEol(next, text)
}
