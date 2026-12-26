import type { Captured } from '../src/lib/exec.js'
import { parseSkillList } from '../src/harness/skills.js'

/** `page` is the HTTP status of the repository in GitHub, or null when nothing answered. */
export type Reading = Captured & { page: number | null }
export type Verdict = { state: 'fine' | 'wrong' | 'unreachable'; reason: string }

/**
 * Tells a mistake in the list of koder from a source that does not answer now.
 * Only the first one may fail a test: the second one is not a fault of koder, and passes on its own.
 */
export function judge({ code, output, page }: Reading, names: string[]): Verdict {
  if (code === 0) {
    const published = parseSkillList(output).map(({ name }) => name)
    if (published.length === 0) return { state: 'wrong', reason: 'koder cannot read the list that "npx skills" prints' }
    const gone = names.filter((name) => !published.includes(name))
    return gone.length > 0 ? { state: 'wrong', reason: `it no longer publishes ${gone.join(', ')}` } : { state: 'fine', reason: '' }
  }
  if (/no (valid )?skills found/i.test(output)) return { state: 'wrong', reason: 'the repository has no valid skills' }
  if (page === 404) return { state: 'wrong', reason: 'the repository does not exist' }
  return { state: 'unreachable', reason: page === null ? 'GitHub does not answer' : `"npx skills" failed, and GitHub answers ${page}` }
}
