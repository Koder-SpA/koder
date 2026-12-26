import { parse, stringify } from 'yaml'
import { isObject, type JsonObject } from './json.js'
import { normalize } from './text.js'

export type Frontmatter = { data: JsonObject | null; body: string; error: string | null }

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
    return { data: null, body, error: String((error as Error).message).split('\n')[0]!.replace(/:$/, '') }
  }
}

export function withFrontmatter(data: JsonObject, body: string): string {
  return `---\n${stringify(data, { lineWidth: 0 }).trim()}\n---\n\n${body.trim()}\n`
}
