import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { stripVTControlCharacters } from 'node:util'
import { packageRoot } from '../../src/lib/package-info.js'
import { BRANDS } from './brands.js'

/** Draws the images of the README. They use system fonts, because an image in GitHub cannot load others. */

export const MODES = ['light', 'dark'] as const
export type Mode = (typeof MODES)[number]

const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace"

const THEME = {
  light: { page: '#ffffff', panel: '#fafafa', line: '#e4e4e7', text: '#18181b', dim: '#71717a', red: '#dc2626', yellow: '#b45309', green: '#15803d', blue: '#2563eb', cyan: '#0e7490', empty: '#e4e4e7' },
  dark: { page: '#0a0a0a', panel: '#111113', line: '#27272a', text: '#ededed', dim: '#8b8b94', red: '#f87171', yellow: '#fbbf24', green: '#4ade80', blue: '#60a5fa', cyan: '#22d3ee', empty: '#2e2e33' },
}
type Theme = (typeof THEME)[Mode]

const escape = (text: string): string => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const round = (value: number): number => Math.round(value * 100) / 100

/** Width of a text in Helvetica, close enough because `textLength` fits the real font to it. */
function textWidth(text: string, size: number): number {
  const width = [...text].reduce((sum, char) => sum + (/[iljtfI.,()' ]/.test(char) ? 0.3 : /[mwMW]/.test(char) ? 0.85 : /[A-Z]/.test(char) ? 0.68 : 0.555), 0)
  return round(width * size)
}

export const logoPath = (id: string, mode: Mode): string => `assets/logos/${id}-${mode}.${BRANDS[id]?.logo?.png ? 'png' : 'svg'}`

/** A pill with the logo and the name of a technology, or only the name. */
export function pill(name: string, mode: Mode, logo: { id: string; wordmark: boolean } | null): string {
  const { panel, line, text } = THEME[mode]
  const height = 36
  const size = 14
  let left = 12
  let mark = ''
  if (logo) {
    const svg = readFileSync(join(packageRoot(), logoPath(logo.id, mode)), 'utf8').replace(/^[\s\S]*?(?=<svg)/, '').trim()
    const [root = ''] = /^<svg[^>]*>/.exec(svg) ?? []
    // Some official files have only a size. Without a viewBox, a smaller size would cut the drawing.
    const side = (name: string): string => new RegExp(` ${name}="([\\d.]+)`).exec(root)?.[1] ?? '1'
    const box = /viewBox="([^"]+)"/.exec(root)?.[1] ?? `0 0 ${side('width')} ${side('height')}`
    const [, , boxWidth = 1, boxHeight = 1] = box.split(/[\s,]+/).map(Number)
    // Astro asks for 24 pixels at least.
    const width = round((24 * boxWidth) / boxHeight)
    mark = svg.replace(root, root.replace(/ (width|height|x|y|viewBox)="[^"]*"/g, '').replace('<svg', `<svg x="${left}" y="6" width="${width}" height="24" viewBox="${box}"`))
    left = round(left + width + 10)
  }
  const label = !logo?.wordmark
  const labelWidth = label ? textWidth(name, size) : 0
  // A line keeps the name apart, so it does not look like a part of the logo.
  const divider = logo && label ? `<path d="M${left} 10v16" stroke="${line}"/>` : ''
  if (divider) left += 10
  const width = Math.ceil(label ? left + labelWidth + 12 : left + 2)
  const title = label ? `<text x="${left}" y="23" textLength="${labelWidth}" fill="${text}" font-family="${SANS}" font-size="${size}" font-weight="500">${escape(name)}</text>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escape(name)}"><title>${escape(name)}</title><rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="8" fill="${panel}" stroke="${line}"/>${mark}${divider}${title}</svg>\n`
}

const ICONS = {
  docs: '<path d="M12 7v13M12 7c-2-1.7-4.7-2-8-2v13c3.3 0 6 .3 8 2 2-1.7 4.7-2 8-2V5c-3.3 0-6 .3-8 2Z"/>',
  contribute: '<circle cx="7" cy="5.5" r="2.5"/><circle cx="7" cy="18.5" r="2.5"/><circle cx="17" cy="8.5" r="2.5"/><path d="M7 8v8M17 11c0 3.5-3.5 4-7.5 5.5"/>',
  support: '<path d="M4 5h16v11h-8l-4.5 4v-4H4ZM8.5 10.5h7"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7.5 9 3 3-3 3M13 15h3.5"/>',
}
export type Icon = keyof typeof ICONS
export const iconNames = Object.keys(ICONS) as Icon[]
export const iconPath = (name: Icon, mode: Mode): string => `assets/icons/${name}-${mode}.svg`

export function icon(name: Icon, mode: Mode): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${THEME[mode].dim}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>\n`
}

/* The banner */

export type Session = { koder: string; steps: { command: string; output: string }[] }
export const readSession = (): Session => JSON.parse(readFileSync(join(packageRoot(), 'assets/hero/session.json'), 'utf8')) as Session

type Run = { text: string; color: keyof Theme; bold: boolean }
const ANSI_COLORS: Record<number, keyof Theme> = { 31: 'red', 32: 'green', 33: 'yellow', 34: 'blue', 36: 'cyan', 39: 'text' }

const ESCAPE = '\u001b['
const STYLE = new RegExp(`(${ESCAPE.replace('[', '\\[')}\\d+m)`)

/** Splits a line with terminal colors in pieces of one style. */
function parseLine(line: string): Run[] {
  const runs: Run[] = []
  let [color, bold, dim]: [keyof Theme, boolean, boolean] = ['text', false, false]
  for (const part of line.split(STYLE)) {
    const code = part.startsWith(ESCAPE) ? Number.parseInt(part.slice(2)) : NaN
    if (Number.isNaN(code)) {
      if (part) runs.push({ text: part, color: dim ? 'dim' : color, bold })
    } else if (code === 1) bold = true
    else if (code === 2) dim = true
    else if (code === 22) bold = dim = false
    else color = ANSI_COLORS[code] ?? 'text'
  }
  return runs
}

export const plain = stripVTControlCharacters

const WIDTH = 1200
const HEIGHT = 640
const TERMINAL = { x: 40, y: 148, width: 1120, height: 452, bar: 44 }
const LINE = 27
const FONT = 18
const CHAR = 10.84
const SECONDS = 18
const TOP = TERMINAL.y + TERMINAL.bar + 36
/** When each command starts and when its screen goes away, in seconds. */
const SCENES = [
  { from: 0, to: 6.4 },
  { from: 6.4, to: 11 },
  { from: 11, to: SECONDS },
]
const TYPING = 0.9

const percent = (seconds: number): string => `${round((Math.min(Math.max(seconds, 0), SECONDS) / SECONDS) * 100)}%`

function drawLine(line: string, y: number, theme: Theme): string {
  if (!plain(line).trim()) return ''
  const x = TERMINAL.x + 28
  const indent = plain(line).search(/\S/)
  // Real rectangles, because the blocks of some fonts leave gaps.
  const meter = /[█░]+/.exec(plain(line))
  if (meter) {
    const [before = '', after = ''] = plain(line).split(meter[0])
    const color = theme[parseLine(line).find(({ text }) => text.includes('█'))?.color ?? 'text']
    const filled = meter[0].split('█').length - 1
    const start = x + before.length * CHAR
    const cells = [...meter[0]].map((_, index) => `<rect x="${round(start + index * CHAR)}" y="${y - 14}" width="${CHAR - 2}" height="17" rx="2" fill="${index < filled ? color : theme.empty}"/>`)
    return `<text x="${round(x + indent * CHAR)}" y="${y}" fill="${color}" font-weight="700">${before.trim()}</text>${cells.join('')}<text x="${round(start + (meter[0].length + 2) * CHAR)}" y="${y}">${escape(after.trim())}</text>`
  }
  const spans = parseLine(line)
    .map(({ text, color, bold }, index) => ({ text: index === 0 ? text.trimStart() : text, color, bold }))
    .filter(({ text }) => text)
    .map(({ text, color, bold }) => {
      const style = `${color === 'text' ? '' : ` fill="${theme[color]}"`}${bold ? ' font-weight="700"' : ''}`
      return style ? `<tspan${style}>${escape(text)}</tspan>` : escape(text)
    })
  return `<text x="${round(x + indent * CHAR)}" y="${y}" xml:space="preserve">${spans.join('')}</text>`
}

export function hero(mode: Mode, tagline: string, session = readSession()): string {
  const theme = THEME[mode]
  const css: string[] = []
  const rows = Math.floor((TERMINAL.height - TERMINAL.bar - 30) / LINE)
  const scenes = session.steps.map(({ command, output }, index) => {
    const { from, to } = SCENES[index]!
    const lines = output.replace(/^\n+/, '').trimEnd().split('\n')
    const last = index === session.steps.length - 1
    const printed = from + 0.5 + TYPING + 0.35
    // What does not fit in the window is only drawn when it scrolls.
    const visible = index === 1 ? lines : lines.slice(0, rows - 1)
    const body = visible.map((line, row) => drawLine(line, TOP + (row + 2) * LINE, theme)).join('')
    // Long output scrolls, as in a real terminal. The first report stays at the top, where the score is.
    const scroll = index === 1 ? Math.max(0, lines.length + 2 - rows) * LINE : 0
    const typed = round(command.length * CHAR)
    css.push(
      `@keyframes s${index}{0%{opacity:${from === 0 ? 1 : 0}}${from === 0 ? '' : `${percent(from)}{opacity:0}${percent(from + 0.01)}{opacity:1}`}${last ? '100%{opacity:1}' : `${percent(to - 0.01)}{opacity:1}${percent(to)}{opacity:0}100%{opacity:0}`}}`,
      // One step per letter.
      `@keyframes t${index}{0%,${percent(from + 0.5)}{transform:translateX(0);animation-timing-function:steps(${command.length})}${percent(from + 0.5 + TYPING)},100%{transform:translateX(${typed}px)}}`,
      `@keyframes o${index}{0%,${percent(printed)}{opacity:0}${percent(printed + 0.01)},100%{opacity:1}}`,
      `.s${index}{animation:s${index} ${SECONDS}s linear infinite${last ? '' : ';opacity:0'}}.t${index}{animation:t${index} ${SECONDS}s linear infinite}.o${index}{animation:o${index} ${SECONDS}s linear infinite}`,
    )
    if (scroll) {
      css.push(`@keyframes r${index}{0%,${percent(printed + 0.3)}{transform:translateY(0)}${percent(printed + 1.9)},100%{transform:translateY(-${scroll}px)}}.r${index}{animation:r${index} ${SECONDS}s ease-in-out infinite}`)
    }
    const x = TERMINAL.x + 28 + 2 * CHAR
    // The cover hides the letters that are not typed yet. Without animation it stays out of the text.
    const cover = `<g class="t${index}" style="transform:translateX(${typed}px)"><rect x="${round(x)}" y="${TOP - 18}" width="${typed + 14}" height="26" fill="${theme.panel}"/><rect x="${round(x + 2)}" y="${TOP - 15}" width="9" height="19" fill="${theme.dim}"/></g>`
    const prompt = `<text x="${TERMINAL.x + 28}" y="${TOP}"><tspan fill="${theme.dim}">$</tspan></text><text x="${round(x)}" y="${TOP}" textLength="${typed}">${escape(command)}</text>${cover}`
    return `<g class="s${index}"><g class="r${index}">${prompt}<g class="o${index}">${body}</g></g></g>`
  })
  const { x, y, width, height, bar } = TERMINAL
  const alt = `koder. ${tagline}`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="${escape(alt)}">
<title>${escape(alt)}</title>
<style>${css.join('')}@media (prefers-reduced-motion:reduce){[class]{animation:none!important}}</style>
<defs><clipPath id="c"><rect x="${x + 1}" y="${y + bar}" width="${width - 2}" height="${height - bar - 12}"/></clipPath><linearGradient id="f" x2="0" y2="1"><stop stop-color="${theme.panel}" stop-opacity="0"/><stop offset="1" stop-color="${theme.panel}"/></linearGradient></defs>
<rect x=".5" y=".5" width="${WIDTH - 1}" height="${HEIGHT - 1}" rx="20" fill="${theme.page}" stroke="${theme.line}"/>
<g transform="translate(40 40)"><rect x=".5" y=".5" width="71" height="71" rx="16" fill="#0a0a0a" stroke="${mode === 'dark' ? '#3f3f46' : '#0a0a0a'}"/><path transform="translate(-4 -3.9) scale(.3125)" fill="#fff" d="M83 70h24v52l42-52h28l-43 53 44 62h-27l-35-48-9 10v38H83Z"/></g>
<g font-family="${SANS}"><text x="136" y="74" fill="${theme.text}" font-size="38" font-weight="700" letter-spacing="-1">koder</text><text x="136" y="106" fill="${theme.dim}" font-size="21">${escape(tagline)}</text></g>
<rect x="${x + 0.5}" y="${y + 0.5}" width="${width - 1}" height="${height - 1}" rx="12" fill="${theme.panel}" stroke="${theme.line}"/>
<path d="M${x} ${y + bar - 0.5}h${width}" stroke="${theme.line}"/>
<g fill="none" stroke="${theme.line}" stroke-width="2"><circle cx="${x + 26}" cy="${y + 22}" r="6"/><circle cx="${x + 48}" cy="${y + 22}" r="6"/><circle cx="${x + 70}" cy="${y + 22}" r="6"/></g>
<g font-family="${MONO}" font-size="${FONT}" fill="${theme.text}"><text x="${WIDTH / 2}" y="${y + 28}" text-anchor="middle" font-size="15" fill="${theme.dim}">my-app</text><g clip-path="url(#c)">${scenes.join('')}</g></g>
<rect x="${x + 1}" y="${y + height - 50}" width="${width - 2}" height="38" fill="url(#f)"/>
</svg>
`
}
