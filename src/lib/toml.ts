import { parse, stringify, type TomlTable } from 'smol-toml'
import { KoderError } from './errors.js'
import { matchEol, normalize } from './text.js'

function isTable(value: unknown): value is TomlTable {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && !(value instanceof Date)
}

/**
 * Appends missing `[section.name]` tables at the end of the file, so the user's
 * comments and formatting survive. Existing tables are never changed.
 */
export function mergeTomlTables(text: string, section: string, tables: Record<string, TomlTable>, file: string): string {
  let current: TomlTable
  try {
    current = parse(normalize(text))
  } catch (error) {
    throw new KoderError(`${file} is not valid TOML (${String((error as Error).message).split('\n')[0]}). Fix it and try again.`)
  }
  const existing = isTable(current[section]) ? current[section] : {}
  const missing = Object.entries(tables).filter(([name]) => !Object.hasOwn(existing, name))
  if (missing.length === 0) return text

  const added = missing.map(([name, table]) => stringify({ [section]: { [name]: table } }).trim()).join('\n\n')
  const base = normalize(text).replace(/\n*$/, '')
  const next = base === '' ? `${added}\n` : `${base}\n\n${added}\n`
  try {
    parse(next)
  } catch {
    throw new KoderError(`${file} defines "${section}" inline, so koder cannot add to it safely. Add these tables by hand:\n\n${added}`)
  }
  return matchEol(next, text)
}
