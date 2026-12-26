import { beforeEach, describe, expect, it, vi } from 'vitest'
import { canGenerate, failingTasks, generate, rulesOf } from '../generate.js'

beforeEach(() => {
  vi.spyOn(process.stdout, 'write').mockReturnValue(true)
})

// Each language has its own file, so that they run at the same time.
describe.skipIf(!canGenerate('rails'))('real Rails', { timeout: 240_000 }, () => {
  it('creates an application that passes the commands that koder documents', async () => {
    const root = await generate('rails', 'my-shop')
    expect(rulesOf(root)).toEqual(['skills/none', 'instructions/placeholder'])
    expect(await failingTasks(root, ['install', 'lint', 'test'])).toEqual([])
  })
})
