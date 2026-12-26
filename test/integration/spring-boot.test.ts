import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { probe } from '../../src/lib/exec.js'
import { canGenerate, failingTasks, generate, rulesOf } from '../generate.js'

let output = ''
beforeEach(() => {
  output = ''
  vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
    output += String(chunk)
    return true
  })
})

// Each language has its own file, so that they run at the same time.
describe.skipIf(!canGenerate('spring-boot'))('real Spring Initializr', { timeout: 240_000 }, () => {
  it('creates an application, which passes the commands that koder documents', async () => {
    const root = await generate('spring-boot', 'my-shop')
    expect(output).toContain('$ curl -fsS https://start.spring.io/starter.tgz')
    expect(output).toContain('| tar -xzf -')
    expect(existsSync(join(root, 'src/main/java/com/example/my_shop/MyShopApplication.java'))).toBe(true)
    expect(rulesOf(root)).toEqual(['skills/none', 'instructions/placeholder'])
    // Creating the project does not need Java, but building it does.
    if (probe(['java', '-version']) !== null) expect(await failingTasks(root, ['test', 'build'])).toEqual([])
  })
})
