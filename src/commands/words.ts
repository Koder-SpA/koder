import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { findAdapter } from '../agents/index.js'
import { KoderError } from '../lib/errors.js'
import { koderCommand } from '../lib/package-info.js'
import { findEntry } from '../mcp/catalog.js'

/** The part of a token of `parseArgs` that matters here. */
type Token = { kind: string; index: number; name?: string; value?: string | undefined; inlineValue?: boolean | undefined }

type ListOption = {
  known: (id: string) => boolean
  /** With its article, for the messages. */
  noun: string
  example: string
  unknown: (word: string, fix: string) => string
}

/** Options that take several ids, also separated by spaces. */
const LISTS: Record<'agent' | 'mcp', ListOption> = {
  agent: {
    known: (id) => findAdapter(id) !== undefined,
    noun: 'an agent',
    example: 'claude-code,codex',
    // Another id of "npx skills" also looks like a folder, so the message explains both.
    unknown: (word, fix) => `There is no folder "${word}", and koder has no adapter with that id. To add it as another agent, use commas: "${fix}"`,
  },
  mcp: {
    known: (id) => findEntry(id) !== undefined,
    noun: 'an MCP server',
    example: 'supabase,github',
    unknown: (word) => `There is no folder "${word}", and koder has no MCP server with that name. See all of them with "${koderCommand('mcp list')}".`,
  },
}
type ListName = keyof typeof LISTS

const ids = (word: string): string[] => word.split(',').filter(Boolean)
const isList = (name: string | undefined): name is ListName => name !== undefined && Object.hasOwn(LISTS, name)

/**
 * Reads `--agent codex claude-code` as two agents, although for `parseArgs` the second word is a folder
 * or a name. `--mcp` works in the same way. Only the words just after the option count, and only the ids
 * that koder knows. When a word can mean two things, it stops instead of guessing.
 */
export function takeWords(tokens: Token[], command: 'new' | 'project' | 'servers', cwd = process.cwd()): Record<ListName, string[]> & { positionals: string[] } {
  const words = new Map<Token, ListName>()
  let last: { token: Token; option: ListName } | undefined
  for (const token of tokens) {
    const follows = last !== undefined && token.kind === 'positional' && token.index === last.token.index + (last.token.kind === 'option' && !last.token.inlineValue ? 2 : 1)
    const word = token.value ?? ''
    if (token.kind === 'option' && isList(token.name)) last = { token, option: token.name }
    else if (last && follows && ids(word).length > 0 && ids(word).every(LISTS[last.option].known)) {
      words.set(token, last.option)
      last = { token, option: last.option }
    } else {
      if (last && follows && command === 'project' && /^[a-z0-9][a-z0-9-]*$/.test(word) && !existsSync(resolve(cwd, word))) {
        throw new KoderError(LISTS[last.option].unknown(word, `--${last.option} ${ids(last.token.value ?? '').join(',')},${word}`), 2)
      }
      last = undefined
    }
  }
  const positionals = tokens.filter((token) => token.kind === 'positional' && !words.has(token)).map(({ value }) => value!)
  for (const [word, option] of words) {
    const value = word.value!
    // In `koder mcp add`, there is no folder and no name to confuse it with.
    const other = command === 'servers' ? false : command === 'project' ? existsSync(resolve(cwd, value)) && 'a folder' : positionals.length === 1 && 'the name of the project'
    if (other) {
      const { noun, example } = LISTS[option]
      const fix = command === 'project' ? `for the folder, use "./${value}"` : `for the name, write it before "--${option}"`
      throw new KoderError(`"${value}" after "--${option}" can be ${noun} or ${other}. For ${noun.replace(/^an /, 'the ')}, use commas, as in "--${option} ${example}"; ${fix}.`, 2)
    }
  }
  const of = (name: ListName): string[] => [...words].flatMap(([word, option]) => (option === name ? ids(word.value!) : []))
  return { agent: of('agent'), mcp: of('mcp'), positionals }
}
