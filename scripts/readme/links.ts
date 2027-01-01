import { existsSync, readFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { packageRoot } from '../../src/lib/package-info.js'
import { withoutComments } from '../../src/lib/text.js'

/** The anchor that GitHub gives to a heading. */
const slug = (heading: string): string =>
  heading
    .replaceAll(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '')
    .replaceAll(' ', '-')

const withoutCode = (markdown: string): string => withoutComments(markdown.replaceAll(/^```[\s\S]*?^```$/gm, ''))

function anchors(markdown: string): Set<string> {
  const page = withoutCode(markdown)
  return new Set([...[...page.matchAll(/^#+ (.+)$/gm)].map((match) => slug(match[1]!)), ...[...page.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]!)])
}

/** Links to files, folders and headings of the repository that do not exist, and images without `alt`. */
export function pageProblems(path: string, markdown: string, root = packageRoot()): string[] {
  const page = withoutCode(markdown).replaceAll(/`[^`\n]+`/g, '`code`')
  const targets = [...page.matchAll(/\]\(<?([^)>\s]+)>?\)| (?:href|src|srcset)="([^"]+)"/g)].map((match) => match[1] ?? match[2]!)
  const broken = targets.filter((target) => {
    if (/^(https?:|mailto:)/.test(target)) return false
    const [file = '', anchor] = target.split('#')
    const full = file ? posix.join(posix.dirname(path), decodeURI(file)) : path
    if (full.startsWith('..') || !existsSync(join(root, full))) return true
    return anchor !== undefined && !anchors(file ? readFileSync(join(root, full), 'utf8') : markdown).has(decodeURI(anchor))
  })
  const images = [...page.matchAll(/<img [^>]*>/g)].filter(([image]) => !/ alt="/.test(image))
  return [...new Set(broken)].map((target) => `broken link: ${target}`).concat(images.map(([image]) => `image without alt: ${image}`))
}
