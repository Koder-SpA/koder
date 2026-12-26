import { beforeEach, describe, expect, it, vi } from 'vitest'
import { canGenerate, failingTasks, generate, rulesOf } from '../generate.js'
import { read } from '../helpers.js'

beforeEach(() => {
  vi.spyOn(process.stdout, 'write').mockReturnValue(true)
})

// Each language has its own file, so that they run at the same time.
describe.skipIf(!canGenerate('laravel'))('real Laravel', { timeout: 240_000 }, () => {
  it('creates an application that passes the commands that koder documents', async () => {
    const root = await generate('laravel', 'my-shop')
    expect(read(root, 'AGENTS.md')).toContain('`vendor/bin/pint --test`, `composer test`')
    // The template ignores /.codex, where koder writes the roles of Codex.
    expect(rulesOf(root)).toEqual(['gitignore/harness', 'instructions/placeholder'])
    expect(await failingTasks(root, ['install', 'lint', 'test'])).toEqual([])
  })
})
