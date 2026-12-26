import { parse, stringify } from 'yaml'
import { isObject, type JsonObject } from './json.js'
import { normalize } from './text.js'

export type Frontmatter = {
  data: JsonObject | null
  body: string
  error: string | null
  /** The YAML error of a file that is only readable after quoting its values. */
  loose?: string
}

/** Quotes `key: value: more`, the mistake that several agents also repair. */
function quoteValues(yaml: string): string {
  return yaml.replace(/^([\w-]+): (?!["'|>[{])(.*: .*)$/gm, (_, key: string, value: string) => `${key}: ${JSON.stringify(value.trim())}`)
}

export function parseFrontmatter(text: string): Frontmatter {
  const normalized = normalize(text)
  const match = /^---[ \t]*\n(?:([\s\S]*?)\n)?---[ \t]*(?:\n|$)/.exec(normalized)
  if (!match) return { data: null, body: normalized, error: null }
  const body = normalized.slice(match[0].length)
  try {
    const data: unknown = parse(match[1] ?? '')
    if (data === null) return { data: {}, body, error: null }
    return isObject(data) ? { data, body, error: null } : { data: null, body, error: 'frontmatter is not a list of fields' }
  } catch (error) {
    const message = String((error as Error).message).split('\n')[0]!.replace(/:$/, '')
    try {
      const data: unknown = parse(quoteValues(match[1] ?? ''))
      if (isObject(data)) return { data, body, error: null, loose: message }
    } catch {
      // Quoting was not enough, so the first error is the useful one.
    }
    return { data: null, body, error: message }
  }
}

export function withFrontmatter(data: JsonObject, body: string): string {
  return `---\n${stringify(data, { lineWidth: 0 }).trim()}\n---\n\n${body.trim()}\n`
}
