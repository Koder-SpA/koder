import { posix } from 'node:path'
import { languageBar, NAMES } from './blocks.js'

/**
 * Builds a translated README from the English one. scripts/readme/translations/<code>.json maps each
 * English text to its translation, so commands, links and tables are always the same in every language.
 */

export type Catalog = Record<string, string>
/** Text of the notice at the top of each translation. It is not in the English README. */
export const NOTICE = 'This is an automatic translation. The [README in English](README.md) is the source of truth.'

const CODE = /(?<!`)`[^`\n]+`(?!`)/g
const LINK = /\]\(([^)]+)\)/g
const letters = (text: string): boolean => /\p{L}/u.test(text.replaceAll(CODE, '').replaceAll(LINK, ']'))
const isNames = (text: string): boolean => text.split(', ').every((name) => NAMES.has(name)) || text === 'koder' || text === 'ECC' || text === 'MCP' || text === 'Id'

/** Calls `translate` with each text that a person reads, and leaves everything else as it is. */
function mapText(markdown: string, translate: (text: string) => string): string {
  const say = (text: string): string => {
    const trimmed = text.trim()
    // A cell that is only a link is the same text for every target.
    const link = /^\[([^\]`]+)\](\([^)]+\))$/.exec(trimmed)
    if (link) return text.replace(trimmed, () => `[${say(link[1]!)}]${link[2]}`)
    return letters(trimmed) && !isNames(trimmed) ? text.replace(trimmed, () => translate(trimmed)) : text
  }
  let code = false
  let comment = false
  return markdown
    .split('\n')
    .map((line) => {
      if (line.startsWith('```')) code = !code
      if (code || line.startsWith('```')) return line
      if (line.startsWith('<!--')) comment = true
      const skip = comment
      if (line.includes('-->')) comment = false
      if (skip || /^> \[!\w+\]$/.test(line)) return line
      if (line.startsWith('|')) return /^[|:\- ]+$/.test(line) ? line : line.split('|').map(say).join('|')
      if (line.startsWith('<')) {
        // A line of HTML with Markdown inside, as the notice of the logos, is one text.
        const wrapped = /^<(sub)>(.+)<\/\1>$/.exec(line)
        if (wrapped) return `<${wrapped[1]}>${say(wrapped[2]!)}</${wrapped[1]}>`
        return line.replaceAll(/ alt="([^"]+)"/g, (_, alt: string) => ` alt="${say(alt)}"`).replaceAll(/>([^<>]+)</g, (_, text: string) => `>${say(text)}<`)
      }
      const [, prefix = '', text = ''] = /^(#+ |- |> |\d+\. )?(.*)$/.exec(line) ?? []
      return prefix + say(text)
    })
    .join('\n')
}

/** Every text of the README, in order and without repetitions. */
export function texts(english: string): string[] {
  const found = new Set([NOTICE])
  mapText(withoutLanguages(english), (text) => {
    found.add(text)
    return text
  })
  return [...found]
}

const LANGUAGE_BLOCK = /(<!-- readme:languages -->\n)[\s\S]*?(\n<!-- \/readme:languages -->)/
const withoutLanguages = (markdown: string): string => markdown.replace(LANGUAGE_BLOCK, '$1$2')

const spans = (text: string): string[] => [...text.matchAll(CODE), ...text.matchAll(LINK)].map(([match]) => match).sort()

/** What is missing, left over or broken in a catalog. */
export function catalogProblems(english: string, catalog: Catalog): string[] {
  const wanted = texts(english)
  return [
    ...wanted.filter((text) => !catalog[text]).map((text) => `not translated: ${text}`),
    ...Object.keys(catalog).filter((text) => !wanted.includes(text)).map((text) => `not in the English README: ${text}`),
    ...wanted.filter((text) => catalog[text] && spans(text).join() !== spans(catalog[text]).join()).map((text) => `different code or links: ${text}`),
    ...wanted.filter((text) => catalog[text] && /[<>|\n]/.test(catalog[text])).map((text) => `has HTML or a table mark: ${text}`),
  ]
}

/** Moves the links and images of a page from the root to docs/<code>/. */
const relocate = (markdown: string, folder: string): string => {
  const move = (target: string): string => (/^(https?:|#|mailto:)/.test(target) ? target : posix.relative(folder, target))
  return markdown.replaceAll(LINK, (_, target: string) => `](${move(target)})`).replaceAll(/ (href|src|srcset)="([^"]+)"/g, (_, name: string, target: string) => ` ${name}="${move(target)}"`)
}

export function translated(english: string, code: string, catalog: Catalog, rtl = false): string {
  const say = (text: string): string => catalog[text] ?? text
  const body = mapText(withoutLanguages(english), say)
    .replace(LANGUAGE_BLOCK, (_, start: string, end: string) => `${start}${languageBar(code)}${end}\n\n<!-- readme:notice -->\n> [!NOTE]\n> ${say(NOTICE)}\n<!-- /readme:notice -->`)
  const page = relocate(body, `docs/${code}`)
  const generated = `<!-- Generated from README.md and scripts/readme/translations/${code}.json by "pnpm readme". Do not edit. -->`
  return `${generated}\n\n${rtl ? rightToLeft(page) : page}`
}

function rightToLeft(markdown: string): string {
  const page = markdown
    // Commands read from left to right in every language.
    .replaceAll(/^```\w+\n[\s\S]*?\n```$/gm, '<div dir="ltr">\n\n$&\n\n</div>')
    // Without this, the first dot or slash of a path moves to its other end.
    .replaceAll(CODE, (span) => (/^`\w/.test(span) ? span : `<code dir="ltr">${span.slice(1, -1).replaceAll('<', '&lt;')}</code>`))
    // GitHub draws an alert only when it is not inside another element.
    .replaceAll(/^> \[!\w+\]\n(?:>.*\n)+/gm, '\n</div>\n\n$&\n<div dir="rtl">\n\n')
  return `<div dir="rtl">\n\n${page}\n</div>\n`
}

/** Headings, blocks of code, images and links of a page, as seen from the root of the repository. */
export function structure(markdown: string, folder = '.'): string[] {
  const page = markdown.replace(LANGUAGE_BLOCK, '').replace(/<!-- readme:notice -->[\s\S]*?<!-- \/readme:notice -->/, '')
  const target = (path: string): string => (/^(https?:|#|mailto:)/.test(path) ? path : posix.join(folder, path))
  const parts = /^```\w*\n[\s\S]*?\n```$|^#+ |<h\d|\]\(([^)]+)\)| (?:href|src|srcset)="([^"]+)"/gm
  // Another language can need another order inside a sentence, so only the order of the blocks counts.
  const found = [...page.matchAll(parts)].map(([match, link, attribute]) => (link ?? attribute ? target(link ?? attribute ?? '') : match))
  const ordered = found.filter((part) => /^(```|#+ |<h\d)/.test(part))
  return [...ordered, ...found.filter((part) => !ordered.includes(part)).sort()]
}
