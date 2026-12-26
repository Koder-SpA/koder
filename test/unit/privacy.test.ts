import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { packageRoot } from '../../src/lib/package-info.js'

/**
 * Names of clients, people and internal tools that must never reach this repository.
 * They are stored as hashes so that this list does not publish them. To add one:
 *   printf 'name' | shasum -a 256 | cut -c1-12
 * Use lowercase, without accents, spaces or punctuation.
 */
const PRIVATE_WORDS = new Set([
  'b14fffa9776b', '5bd9bb38828c', '66c9b3cb1458', '6a62362c11e9', 'd4e17d010fe2', 'a1c36cad54cb',
  'cde15c9bdbdd', '1e113d6a827f', '7cd0e81a5ddc', 'a75f0a498262', '1a2d9eef0610', '072c8b65eb84',
  '13ab82ae77fb', '1e32847769dc', '651b2c67d536', 'ef5b8eb117bf', '794c0e8c1445', 'c2c591fbb5d1',
  'ed76bdf307e7', '45c24b26d373', '9ad08878dc38', 'e480e0703430', '6bd792561150', 'ac8dd56630f6',
  'c5b2682dc5ee', '3c707db52965', 'dad8636fd9e7',
])

/** GitHub needs the public account name of the owner in these two files. It goes nowhere else. */
const OWNER_WORD = '3c707db52965'
const OWNER_FILES = new Set(['.github/CODEOWNERS', '.github/dco-exempt-authors.txt'])

/**
 * The only exception: the public website of the company, which the README links. The name of the
 * company stays forbidden anywhere else, and so do its email addresses and its other subdomains.
 */
const PUBLIC_DOMAIN = 'koderspa.com'
const PUBLIC_SITE = new RegExp(`(?<![\\w@.])(?:www\\.)?${PUBLIC_DOMAIN.replace('.', '\\.')}(?!\\w|\\.\\w)`, 'g')

const PATTERNS: [string, RegExp][] = [
  ['personal path', /(?:\/Users\/|\/home\/|C:\\Users\\)(?!me\b|you\b|user\b|alice\b)[A-Za-z0-9._-]+/],
  ['email address', /[\w.+-]+@(?!example\.)[\w-]+\.(?:com|cl|org|net|io|dev)\b/],
  ['access token', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,}|sk-[A-Za-z0-9_-]{30,}|AKIA[A-Z0-9]{16}|xox[abpr]-[\w-]{20,})/],
]

const wordHash = (word: string): string => createHash('sha256').update(word).digest('hex').slice(0, 12)

export function privateWords(text: string): string[] {
  const plain = text.replace(PUBLIC_SITE, '').normalize('NFD').replace(/\p{M}/gu, '')
  // Split camelCase and punctuation, and also try each identifier as a whole.
  const words = plain.split(/[^A-Za-z0-9]+/).flatMap((word) => [word, ...word.split(/(?<=[a-z0-9])(?=[A-Z])/)])
  return [...new Set(words.map((word) => word.toLowerCase()))].filter((word) => word && PRIVATE_WORDS.has(wordHash(word)))
}

const root = packageRoot()
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' })
  .split('\n')
  // Symlinks point to files that are already in the list.
  .filter((file) => file && file !== 'pnpm-lock.yaml' && lstatSync(join(root, file), { throwIfNoEntry: false })?.isFile())

describe('nothing private is published', () => {
  it('covers the harness', () => {
    expect(files.filter((file) => file.startsWith('harness/')).length).toBeGreaterThan(10)
  })

  it.each(files)('%s', (file) => {
    const text = readFileSync(join(root, file), 'utf8')
    const found = privateWords(`${file}\n${text}`).filter((word) => !(OWNER_FILES.has(file) && wordHash(word) === OWNER_WORD))
    expect(found).toEqual([])
    for (const [label, pattern] of PATTERNS) expect(pattern.exec(text)?.[0], label).toBeUndefined()
  })

  it('allows the website of the company, and nothing else of it', () => {
    const [name] = PUBLIC_DOMAIN.split('.')
    for (const text of [`https://www.${PUBLIC_DOMAIN}`, `(${PUBLIC_DOMAIN}).`, `website-${PUBLIC_DOMAIN}-52525b`]) expect(privateWords(text), text).toEqual([])
    for (const text of [name!, `hello@${PUBLIC_DOMAIN}`, `internal.${PUBLIC_DOMAIN}`, `${PUBLIC_DOMAIN}.example`]) expect(privateWords(text), text).toEqual([name])
    expect(PATTERNS.some(([, pattern]) => pattern.test(`hello@${PUBLIC_DOMAIN}`))).toBe(true)
  })

  it('has no ticket keys in the harness', () => {
    for (const file of files.filter((name) => name.startsWith('harness/'))) {
      expect(readFileSync(join(root, file), 'utf8')).not.toMatch(/\b[A-Z]{2,5}-\d+\b/)
    }
  })
})
