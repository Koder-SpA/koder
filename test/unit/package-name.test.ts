import { execFileSync } from 'node:child_process'
import { lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { packageRoot } from '../../src/lib/package-info.js'

/** The name of the npm package can change: see "The npm package" in docs/decisions.md, the only page that names the others. */
const root = packageRoot()
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { name: string; bin: Record<string, string>; publishConfig: { access: string } }
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' })
  .split('\n')
  .filter((file) => file && file !== 'docs/decisions.md' && lstatSync(join(root, file), { throwIfNoEntry: false })?.isFile())

/** The package after npx, dlx, bunx or npm, in the address of its page, and in its badges. */
const MENTION = /(?:(?:npx|dlx|bunx|npm (?:view|deprecate|install|i)|-g) |npmjs\.com\/package\/|\/npm\/(?:v|dm)\/)((?:@[\w-]+\/)?koder(?:-cli)?)(?![\w/-])/g

it('names the npm package the same way in every instruction, link and badge', () => {
  const mentions = files.flatMap((file) => Array.from(readFileSync(join(root, file), 'utf8').matchAll(MENTION), ([, name]) => ({ file, name })))
  expect(mentions.length).toBeGreaterThan(100)
  expect(mentions.filter(({ name }) => name !== pkg.name)).toEqual([])
})

it('installs the command koder from a public package', () => {
  expect(Object.keys(pkg.bin)).toEqual(['koder'])
  expect(pkg.publishConfig.access).toBe('public')
})
