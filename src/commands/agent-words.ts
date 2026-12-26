import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { findAdapter } from '../agents/index.js'
import { KoderError } from '../lib/errors.js'

/** The part of a token of `parseArgs` that matters here. */
type Token = { kind: string; index: number; name?: string; value?: string | undefined; inlineValue?: boolean | undefined }

const ids = (word: string): string[] => word.split(',').filter(Boolean)
const isAgent = (word: string): boolean => ids(word).length > 0 && ids(word).every((id) => findAdapter(id) !== undefined)

/**
 * Reads `--agent codex claude-code` as two agents, although for `parseArgs` the second word is a folder
 * or a name. Only the words just after `--agent` count, and only the ids that koder knows. When a word
 * can mean two things, it stops instead of guessing.
 */
export function takeAgentWords(tokens: Token[], command: 'new' | 'project', cwd = process.cwd()): { agents: string[]; positionals: string[] } {
  const words = new Set<Token>()
  let last: Token | undefined
  for (const token of tokens) {
    const follows = last !== undefined && token.kind === 'positional' && token.index === last.index + (last.kind === 'option' && !last.inlineValue ? 2 : 1)
    if (token.kind === 'option' && token.name === 'agent') last = token
    else if (follows && isAgent(token.value ?? '')) {
      words.add(token)
      last = token
    } else {
      // Another id of "npx skills" also looks like a folder, so the message explains both.
      if (follows && command === 'project' && /^[a-z0-9][a-z0-9-]*$/.test(token.value!) && !existsSync(resolve(cwd, token.value!))) {
        throw new KoderError(`There is no folder "${token.value}", and koder has no adapter with that id. To add it as another agent, use commas: ${example(last!, token)}`, 2)
      }
      last = undefined
    }
  }
  const positionals = tokens.filter((token) => token.kind === 'positional' && !words.has(token)).map(({ value }) => value!)
  for (const word of words) {
    const value = word.value!
    const other = command === 'project' ? existsSync(resolve(cwd, value)) && 'a folder' : positionals.length === 1 && 'the name of the project'
    if (other) {
      const fix = command === 'project' ? `for the folder, use "./${value}"` : `for the name, write it before "--agent"`
      throw new KoderError(`"${value}" after "--agent" can be an agent or ${other}. For the agent, use commas, as in "--agent claude-code,codex"; ${fix}.`, 2)
    }
  }
  return { agents: [...words].flatMap(({ value }) => ids(value!)), positionals }
}

const example = (last: Token, token: Token): string => `"--agent ${ids(last.value ?? '').join(',')},${token.value}"`
