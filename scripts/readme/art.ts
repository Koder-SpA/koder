import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { stripVTControlCharacters } from 'node:util'
import { packageRoot } from '../../src/lib/package-info.js'
import { BRANDS } from './brands.js'
import { ROWS, Terminal, type Line } from './terminal.js'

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

/** What koder prints after a key. `running` means that another program works before the next frame. */
export type Frame = { key: string; output: string; running?: true }
export type Session = { koder: string; reports: { before: string; after: string }; steps: { command: string; frames: Frame[] }[] }
export const readSession = (): Session => JSON.parse(readFileSync(join(packageRoot(), 'assets/hero/session.json'), 'utf8')) as Session

export const plain = stripVTControlCharacters

const LINE = 25
const FONT = 17
const CHAR = 10.24
const WIDTH = 1200
const BAR = 44
const TERMINAL = { x: 40, y: 148, width: 1120, height: BAR + ROWS * LINE + 32 }
const HEIGHT = TERMINAL.y + TERMINAL.height + 40
const LEFT = TERMINAL.x + 28
/** Baseline of the first line. */
const TOP = TERMINAL.y + BAR + 34

/** Seconds. The banner has to be readable without a pause button. */
const TIME = {
  /** Before the first letter of a command, for each letter, and before its output. */
  start: 0.8,
  letter: 0.09,
  output: 0.5,
  /** To look at a new question, between two arrows, and to look at the answer before Enter. */
  question: 2.4,
  move: 0.45,
  type: 0.18,
  enter: 1.3,
  /** While another program works. */
  running: 2,
  /** To read printed text, for each line. */
  line: 0.21,
  scroll: 0.8,
  /** The last screen, before it starts again. */
  end: 9,
}

/** What the terminal shows since `from`. `smooth` moves to the new lines slowly. */
type Shot = { from: number; lines: Line[]; scroll: number; smooth: boolean }
type Scene = { command: string; from: number; typed: number; to: number; shots: Shot[] }

const lineText = (line: Line): string => Array.from(line, (cell) => cell?.char ?? ' ').join('').trimEnd()

/** Decides when each screen appears. */
export function timeline({ steps }: Session): { scenes: Scene[]; seconds: number } {
  let now = 0
  const scenes = steps.map(({ command, frames }): Scene => {
    const terminal = new Terminal(1)
    const from = now
    const typed = from + TIME.start + command.length * TIME.letter
    const shots: Shot[] = []
    now = typed + TIME.output
    let question = ''
    frames.forEach(({ output, running }, index) => {
      const [top, known] = [terminal.scroll, terminal.lines.length]
      // The empty lines at the end of a command only push away what a person reads.
      terminal.write(index < frames.length - 1 ? output : output.trimEnd())
      const lines = terminal.lines.map((line) => [...line])
      const next = frames[index + 1]
      const asked = lines.map(lineText).findLast((line) => line.startsWith('◆')) ?? ''
      const printed = lines.slice(known - 1).filter((line) => lineText(line)).length * TIME.line
      // Long output goes page by page. A question redraws its lines, so it changes at once.
      const paged = !asked && terminal.scroll > top
      if (paged) {
        for (let scroll = top; scroll < terminal.scroll; scroll = Math.min(terminal.scroll, scroll + ROWS - 2)) {
          const seen = lines.slice(Math.max(known - 1, scroll), scroll + ROWS).filter((line) => lineText(line)).length
          shots.push({ from: now, lines, scroll, smooth: scroll > top })
          if (seen > 0) now += seen * TIME.line + TIME.scroll
        }
      }
      shots.push({ from: now, lines, scroll: terminal.scroll, smooth: paged })
      if (running) now += TIME.running
      else if (!next) now += Math.max(3, Math.min(printed, ROWS * TIME.line)) + (paged ? TIME.scroll : 0)
      else {
        // A new question comes with its own time, and more when koder printed a plan above it.
        if (asked !== question) now += Math.max(TIME.question, Math.min(printed, ROWS * TIME.line) * 0.75)
        now += next.key === 'enter' ? TIME.enter : next.key.length === 1 ? TIME.type : TIME.move
      }
      question = asked
    })
    return { command, from, typed, to: now, shots }
  })
  const last = scenes.at(-1)!
  last.to = Math.max(last.to, last.shots.at(-1)!.from + TIME.end)
  return { scenes, seconds: round(last.to) }
}

/** Symbols drawn as shapes, because their size changes between fonts. `x` and `y` are the center of the cell. */
const SHAPES: Record<string, (x: number, y: number) => string> = {
  '│': (x, y) => `d="M${x} ${y - LINE / 2}v${LINE}" fill="none"`,
  '┌': (x, y) => `d="M${x + 6} ${y}h-6v${LINE / 2}" fill="none"`,
  '└': (x, y) => `d="M${x} ${y - LINE / 2}v${LINE / 2}h6" fill="none"`,
  '◆': (x, y) => `d="M${x} ${y - 6}l6 6-6 6-6-6Z" fill="COLOR"`,
  '◇': (x, y) => `d="M${x} ${y - 6}l6 6-6 6-6-6Z" fill="none"`,
  '●': (x, y) => `d="M${x - 5} ${y}a5 5 0 1 0 10 0 5 5 0 1 0-10 0Z" fill="COLOR"`,
  '○': (x, y) => `d="M${x - 5} ${y}a5 5 0 1 0 10 0 5 5 0 1 0-10 0Z" fill="none"`,
  '◼': (x, y) => `d="M${x - 5} ${y - 5}h10v10h-10Z" fill="COLOR"`,
  '◻': (x, y) => `d="M${x - 5} ${y - 5}h10v10h-10Z" fill="none"`,
}

/** Draws each piece in its own column, so the text stays aligned with any font. */
function drawLine(line: Line, y: number, theme: Theme): string {
  const shapes: string[] = []
  const runs: { x: number; text: string; color: keyof Theme; bold: boolean }[] = []
  let open = false
  const cells = Array.from(line)
  cells.forEach((cell, column) => {
    const x = round(LEFT + column * CHAR)
    const shape = cell && SHAPES[cell.char]
    if (!cell || cell.char === ' ' && !cell.inverse) {
      // One space stays inside of its text, and more start another one.
      if (open && cells[column + 1] && cells[column + 1]!.char !== ' ') runs.at(-1)!.text += ' '
      else open = false
    } else if (cell.char === '█' || cell.char === '░') {
      const meter = [cells[column - 1]?.char, cells[column + 1]?.char].some((char) => char === '█' || char === '░')
      shapes.push(`<rect x="${x}" y="${y - 14}" width="${round(CHAR - (meter ? 2 : 0))}" height="17"${meter ? ' rx="2"' : ''} fill="${cell.char === '░' ? theme.empty : theme[cell.color]}"/>`)
      open = false
    } else if (shape) {
      const color = theme[cell.color]
      shapes.push(`<path ${shape(round(x + CHAR / 2), y - 5.5).replace('COLOR', color)} stroke="${color}"/>`)
      open = false
    } else {
      if (cell.inverse) shapes.push(`<rect x="${x}" y="${y - 14}" width="${CHAR}" height="18" fill="${theme.text}"/>`)
      const color = cell.inverse ? 'panel' : cell.color
      const last = runs.at(-1)
      if (open && last?.color === color && last.bold === cell.bold) last.text += cell.char
      else runs.push({ x, text: cell.char, color, bold: cell.bold })
      open = true
    }
  })
  const spans = runs.map(({ x, text, color, bold }) => `<tspan x="${x}"${color === 'text' ? '' : ` fill="${theme[color]}"`}${bold ? ' font-weight="700"' : ''}>${escape(text.trimEnd())}</tspan>`)
  return `${shapes.join('')}${spans.length > 0 ? `<text y="${y}">${spans.join('')}</text>` : ''}`
}

export function hero(mode: Mode, tagline: string, session = readSession()): string {
  const theme = THEME[mode]
  const { scenes, seconds } = timeline(session)
  const css: string[] = []
  const percent = (time: number): string => `${Math.round((Math.min(time, seconds) / seconds) * 1e4) / 100}%`
  /** Without animation, only what the last screen shows is visible. */
  const shown = new Map<string, string>()
  const during = (from: number, to: number): string => {
    const key = `${percent(from)} ${percent(to)}`
    const name = shown.get(key) ?? `v${shown.size}`
    if (!shown.has(key)) {
      shown.set(key, name)
      const last = to >= seconds
      css.push(`@keyframes ${name}{0%{opacity:${from === 0 ? 1 : 0}}${from === 0 ? '' : `${percent(from)}{opacity:1}`}${last ? '100%{opacity:1}' : `${percent(to)},100%{opacity:0}`}}.${name}{animation:${name} ${seconds}s step-end infinite${last ? '' : ';opacity:0'}}`)
    }
    return name
  }

  const drawn = scenes.map(({ command, from, typed, to, shots }, index) => {
    // A line that does not change between two screens is drawn once.
    const groups = new Map<string, string[]>()
    const rows = Math.max(...shots.map(({ lines }) => lines.length))
    for (let row = 1; row < rows; row += 1) {
      let since = 0
      const draw = (shot: number): string => drawLine(shots[shot]?.lines[row] ?? [], TOP + row * LINE, theme)
      for (let shot = 1; shot <= shots.length; shot += 1) {
        const content = draw(since)
        if (shot < shots.length && draw(shot) === content) continue
        if (content) {
          const name = during(shots[since]!.from, shots[shot]?.from ?? to)
          groups.set(name, [...(groups.get(name) ?? []), content])
        }
        since = shot
      }
    }

    const moves: string[] = []
    let scroll = 0
    for (const shot of shots) {
      if (shot.scroll === scroll) continue
      const position = (lines: number): string => `{transform:translateY(${-lines * LINE}px)${lines === scroll && shot.smooth ? ';animation-timing-function:ease-in-out' : ''}}`
      moves.push(`${percent(shot.from)}${position(shot.smooth ? scroll : shot.scroll)}`, ...(shot.smooth ? [`${percent(shot.from + TIME.scroll)}${position(shot.scroll)}`] : []))
      scroll = shot.scroll
    }
    const end = `transform:translateY(${-scroll * LINE}px)`
    if (moves.length > 0) css.push(`@keyframes r${index}{0%{transform:none}${moves.join('')}100%{${end}}}.r${index}{animation:r${index} ${seconds}s step-end infinite;${end}}`)

    const x = LEFT + 2 * CHAR
    const length = round(command.length * CHAR)
    // One step per letter. The cover hides the ones that are not typed yet.
    css.push(
      `@keyframes t${index}{0%,${percent(from + TIME.start)}{transform:none;animation-timing-function:steps(${command.length})}${percent(typed)},100%{transform:translateX(${length}px)}}.t${index}{animation:t${index} ${seconds}s linear infinite;transform:translateX(${length}px)}`,
    )
    const cursor = during(from, shots[0]!.from)
    const cover = `<g class="${cursor}"><g class="t${index}"><rect x="${round(x)}" y="${TOP - 18}" width="${length + 14}" height="25" fill="${theme.panel}"/><rect x="${round(x + 2)}" y="${TOP - 14}" width="9" height="18" fill="${theme.dim}"/></g></g>`
    const prompt = `<g class="${during(from, to)}"><text x="${LEFT}" y="${TOP}" fill="${theme.dim}">$</text><text x="${round(x)}" y="${TOP}" textLength="${length}">${escape(command)}</text></g>${cover}`
    return `<g class="r${index}">${prompt}${[...groups].map(([name, content]) => `<g class="${name}">${content.join('')}</g>`).join('')}</g>`
  })
  const { x, y, width, height } = TERMINAL
  const bar = BAR
  const alt = `koder. ${tagline}`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="${escape(alt)}">
<title>${escape(alt)}</title>
<style>${css.join('')}@media (prefers-reduced-motion:reduce){[class]{animation:none!important}}</style>
<defs><clipPath id="c"><rect x="${x + 1}" y="${TOP - 18}" width="${width - 2}" height="${ROWS * LINE}"/></clipPath></defs>
<rect x=".5" y=".5" width="${WIDTH - 1}" height="${HEIGHT - 1}" rx="20" fill="${theme.page}" stroke="${theme.line}"/>
<g transform="translate(40 40)"><rect x=".5" y=".5" width="71" height="71" rx="16" fill="#0a0a0a" stroke="${mode === 'dark' ? '#3f3f46' : '#0a0a0a'}"/><path transform="translate(-4 -3.9) scale(.3125)" fill="#fff" d="M83 70h24v52l42-52h28l-43 53 44 62h-27l-35-48-9 10v38H83Z"/></g>
<g font-family="${SANS}"><text x="136" y="74" fill="${theme.text}" font-size="38" font-weight="700" letter-spacing="-1">koder</text><text x="136" y="106" fill="${theme.dim}" font-size="21">${escape(tagline)}</text></g>
<rect x="${x + 0.5}" y="${y + 0.5}" width="${width - 1}" height="${height - 1}" rx="12" fill="${theme.panel}" stroke="${theme.line}"/>
<path d="M${x} ${y + bar - 0.5}h${width}" stroke="${theme.line}"/>
<g fill="none" stroke="${theme.line}" stroke-width="2"><circle cx="${x + 26}" cy="${y + 22}" r="6"/><circle cx="${x + 48}" cy="${y + 22}" r="6"/><circle cx="${x + 70}" cy="${y + 22}" r="6"/></g>
<g font-family="${MONO}" font-size="${FONT}" fill="${theme.text}"><text x="${WIDTH / 2}" y="${y + 28}" text-anchor="middle" font-size="15" fill="${theme.dim}">Terminal</text><g clip-path="url(#c)" stroke-width="1.5">${drawn.join('')}</g></g>
</svg>
`
}
