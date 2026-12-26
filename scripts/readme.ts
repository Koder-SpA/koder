import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { pathToFileURL } from 'node:url'
import { packageRoot } from '../src/lib/package-info.js'
import { runScript, type Generated } from './generated.js'
import { hero, icon, iconNames, iconPath, MODES, pill } from './readme/art.js'
import { blocks, frameworks, hasLogo, pillPath, sources, TAGLINE } from './readme/blocks.js'
import { BRANDS } from './readme/brands.js'
import { TRANSLATIONS } from './readme/languages.js'
import { pageProblems } from './readme/links.js'
import { catalogProblems, structure, texts, translated, type Catalog } from './readme/translate.js'

/**
 * Writes the images of the README, the parts of README.md between "readme:" marks, and its translations.
 *
 *   pnpm readme                 write everything. A text without translation stays in English
 *   pnpm readme:check           fail if something is out of date, not translated or has a broken link
 *   pnpm readme --texts <code>  print the texts that a language still needs, as JSON
 */
const read = (path: string): string => readFileSync(join(packageRoot(), path), 'utf8')
const catalogPath = (code: string): string => `scripts/readme/translations/${code}.json`
const catalogOf = (code: string): Catalog => (existsSync(join(packageRoot(), catalogPath(code))) ? (JSON.parse(read(catalogPath(code))) as Catalog) : {})

function english(): string {
  let page = read('README.md')
  for (const [name, block] of Object.entries(blocks)) {
    const pattern = new RegExp(`(<!-- readme:${name} -->\\n)[\\s\\S]*?(<!-- /readme:${name} -->)`)
    if (!pattern.test(page)) throw new Error(`README.md has no marks for the block "${name}"`)
    page = page.replace(pattern, (_, start: string, end: string) => `${start}${block()}\n${end}`)
  }
  return page
}

export function readme(): Generated {
  const page = english()
  const files: Record<string, string> = { 'README.md': page, 'assets/logos/SOURCES.md': sources() }
  for (const { code, rtl } of TRANSLATIONS) files[`docs/${code}/README.md`] = translated(page, code, catalogOf(code), rtl)
  for (const mode of MODES) {
    files[`assets/hero/banner-${mode}.svg`] = hero(mode, TAGLINE)
    for (const name of iconNames) files[iconPath(name, mode)] = icon(name, mode)
    for (const { id, name } of frameworks) {
      files[pillPath(id, mode)] = pill(name, mode, hasLogo(id) ? { id, wordmark: BRANDS[id]?.wordmark ?? false } : null)
    }
  }
  return { command: 'readme', files, folder: 'assets/pills' }
}

/** Problems that writing the files again does not fix. */
export function readmeProblems(): string[] {
  const page = english()
  const expected = structure(page).join('\n')
  const translations = TRANSLATIONS.flatMap(({ code }) => {
    const path = `docs/${code}/README.md`
    if (!existsSync(join(packageRoot(), path))) return [`${path}: missing`]
    const same = structure(read(path), posix.dirname(path)).join('\n') === expected
    return [...catalogProblems(page, catalogOf(code)).map((problem) => `${catalogPath(code)}: ${problem}`), ...(same ? [] : [`${path}: its headings, code or links are not the same as in English`])]
  })
  const pages = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '*.md'], { cwd: packageRoot(), encoding: 'utf8' })
    .split('\n')
    // harness/ holds templates for other repositories.
    .filter((path) => path && !path.startsWith('harness/') && existsSync(join(packageRoot(), path)))
  return [...translations, ...pages.flatMap((path) => pageProblems(path, read(path)).map((problem) => `${path}: ${problem}`))]
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const language = process.argv[process.argv.indexOf('--texts') + 1]
  if (process.argv.includes('--texts')) {
    const catalog = language ? catalogOf(language) : {}
    console.log(JSON.stringify(Object.fromEntries(texts(english()).filter((text) => !catalog[text]).map((text) => [text, ''])), null, 2))
  } else {
    runScript(import.meta.url, readme)
    const problems = readmeProblems()
    if (problems.length > 0) {
      console.error(`${problems.length} problems in the README or its translations:\n${problems.slice(0, 40).map((problem) => `  ${problem}`).join('\n')}`)
      if (process.argv.includes('--check')) process.exitCode = 1
    }
  }
}
