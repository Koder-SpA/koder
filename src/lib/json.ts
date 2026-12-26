import { applyEdits, modify, parse, printParseErrorCode, type ParseError } from 'jsonc-parser'
import { KoderError } from './errors.js'

export type Json = null | boolean | number | string | Json[] | { [key: string]: Json }
export type JsonObject = { [key: string]: Json }

export function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Parses JSON with comments and trailing commas, which several agents accept. */
export function parseJsonc(text: string): { value: unknown; error: string | null } {
  const errors: ParseError[] = []
  const value: unknown = parse(text.replace(/^\uFEFF/, ''), errors, { allowTrailingComma: true })
  const first = errors[0]
  return { value, error: first ? `${printParseErrorCode(first.error)} at offset ${first.offset}` : null }
}

type Addition = { path: (string | number)[]; value: Json; append: boolean }

function additions(current: unknown, wanted: JsonObject, path: (string | number)[], entriesAt: string): Addition[] {
  const result: Addition[] = []
  for (const [key, value] of Object.entries(wanted)) {
    const existing = isObject(current) && Object.hasOwn(current, key) ? current[key] : undefined
    const at = [...path, key]
    if (existing === undefined) {
      result.push({ path: at, value, append: false })
    } else if (path.length > 0 && path.join('.') === entriesAt) {
      // The user already has an entry with this name. Mixing both would break it.
    } else if (isObject(existing) && isObject(value)) {
      result.push(...additions(existing, value, at, entriesAt))
    } else if (Array.isArray(existing) && Array.isArray(value)) {
      for (const item of value) {
        if (!existing.some((other) => JSON.stringify(other) === JSON.stringify(item))) {
          result.push({ path: at, value: item, append: true })
        }
      }
    }
    // Any other existing value belongs to the user and always wins.
  }
  return result
}

/**
 * Adds what is missing. Existing values, comments and formatting are never changed.
 * `entriesAt` is the path of an object whose entries are added whole or not at all.
 */
export function mergeJson(text: string, wanted: JsonObject, file: string, entriesAt = ''): string {
  if (text.trim() === '') return `${JSON.stringify(wanted, null, 2)}\n`
  const { value, error } = parseJsonc(text)
  if (error || !isObject(value)) throw new KoderError(`${file} is not a valid JSON object (${error ?? 'unexpected type'}). Fix it and try again.`)

  const indent = /\n([ \t]+)"/.exec(text)?.[1] ?? '  '
  const formattingOptions = {
    insertSpaces: !indent.startsWith('\t'),
    tabSize: indent.startsWith('\t') ? 1 : indent.length,
    eol: text.includes('\r\n') ? '\r\n' : '\n',
  }
  let next = text
  for (const addition of additions(value, wanted, [], entriesAt)) {
    const path = addition.append ? [...addition.path, -1] : addition.path
    next = applyEdits(next, modify(next, path, addition.value, { formattingOptions }))
  }
  return next
}
