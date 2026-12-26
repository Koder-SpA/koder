import { parse, stringify, type TomlTable } from 'smol-toml'
import { KoderError } from './errors.js'
import { matchEol, normalize } from './text.js'

function isTable(value: unknown): value is TomlTable {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && !(value instanceof Date)
}

/** Names of the tables in a section, written as `[section.name]` or as `[[section]]` with a `name`. */
function tableNames(section: unknown): string[] {
  if (Array.isArray(section)) return section.flatMap((entry) => (isTable(entry) && typeof entry.name === 'string' ? [entry.name] : []))
  return isTable(section) ? Object.keys(section) : []
}

/**
 * Appends missing `[section.name]` tables at the end of the file, so the user's
 * comments and formatting survive. Existing tables are never changed. With `list`,
 * each table is a `[[section]]` entry that holds its name.
 */
export function mergeTomlTables(text: string, section: string, tables: Record<string, TomlTable>, file: string, list = false): string {
  let current: TomlTable
  try {
    current = parse(normalize(text))
  } catch (error) {
    throw new KoderError(`${file} is not valid TOML (${String((error as Error).message).split('\n')[0]}). Fix it and try again.`)
  }
  const names = tableNames(current[section])
  const missing = Object.entries(tables).filter(([name]) => !names.includes(name))
  if (missing.length === 0) return text

  const added = missing.map(([name, table]) => stringify({ [section]: list ? [{ name, ...table }] : { [name]: table } }).trim()).join('\n\n')
  const base = normalize(text).replace(/\n*$/, '')
  const next = base === '' ? `${added}\n` : `${base}\n\n${added}\n`
  try {
    parse(next)
  } catch {
    throw new KoderError(`${file} defines "${section}" inline, so koder cannot add to it safely. Add these tables by hand:\n\n${added}`)
  }
  return matchEol(next, text)
}
