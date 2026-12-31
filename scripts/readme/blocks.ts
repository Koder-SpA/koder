import { describePieces } from '../agent-docs.js'
import { adapters } from '../../src/agents/index.js'
import { RULES } from '../../src/doctor/rules.js'
import { ecosystems } from '../../src/ecosystems/index.js'
import { loadHarness } from '../../src/harness/content.js'
import { packageRoot } from '../../src/lib/package-info.js'
import { frameworkSource } from '../../src/harness/skills.js'
import { presets } from '../../src/presets/index.js'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { iconPath, logoPath, MODES, plain, readSession, type Icon, type Mode } from './art.js'
import { BRANDS } from './brands.js'
import { LANGUAGES } from './languages.js'

/** The parts of the README that come from the code. They are in English, and translate.ts translates them. */

const REPOSITORY = 'https://github.com/Koder-SpA/koder'
export const TAGLINE = 'Create, equip and audit projects so coding agents can work in them.'

/** Frameworks whose official generator runs in test/integration. Add yours when its test does. */
const TESTED = new Set([
  'nextjs', 'nestjs', 'react', 'angular', 'nuxt', 'sveltekit', 'astro', 'expo', 'django', 'fastapi', 'go', 'laravel', 'rails', 'spring-boot',
  'react-native', 'flutter', 'ionic-capacitor', 'dotnet-maui', 'android-kotlin', 'swift-package',
])
/** The order to show them. `presets` has the order to detect them. The ones that are not here go last. */
const ORDER = [...TESTED]

const position = (id: string): number => (ORDER.includes(id) ? ORDER.indexOf(id) : ORDER.length)
export const frameworks = presets.filter(({ id }) => id !== 'generic').sort((a, b) => position(a.id) - position(b.id))
/** Names of products, which stay the same in every language. */
export const NAMES = new Set([...frameworks, ...adapters, ...ecosystems].map(({ name }) => name))

/** Agents: the formats follow the official documentation. koder does not run the agents. */
const DOCUMENTED = 'Documented'
/** Frameworks: a test runs the official generator. */
const VERIFIED = 'Verified'
const DOCS_ONLY = 'Docs only'

export const hasLogo = (id: string): boolean => BRANDS[id]?.logo !== undefined && MODES.every((mode) => existsSync(join(packageRoot(), logoPath(id, mode))))

function picture(path: (mode: Mode) => string, attributes: string): string {
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="${path('dark')}" /><img src="${path('light')}" ${attributes} /></picture>`
}

const heroPath = (mode: Mode): string => `assets/hero/banner-${mode}.svg`
export const pillPath = (id: string, mode: Mode): string => `assets/pills/${id}-${mode}.svg`

const banner = (): string =>
  `<p align="center">\n${picture(heroPath, `width="100%" alt="A terminal: the menu of koder creates a Next.js app and asks for the framework, the name and the coding agents. Then koder skills adds an official skill, and koder doctor scores the app."`)}\n</p>`

/** `current` is the code of the language of the page, whose links start in the root of the repository. */
export function languageBar(current: string): string {
  const links = LANGUAGES.map(({ code, name }) => (code === current ? `<strong>${name}</strong>` : `<a href="${code === 'en' ? 'README.md' : `docs/${code}/README.md`}">${name}</a>`))
  return `<p align="center">\n${links.join(' |\n')}\n</p>`
}

function badges(): string {
  const shield = (path: string): string => `https://img.shields.io/${path}${path.includes('?') ? '&' : '?'}style=flat&labelColor=3f3f46`
  // Two rows: what koder is, and its community. The dynamic ones work when the repository and the package are public.
  const rows: [string, string, string][][] = [
    [
      ['LICENSE', shield('badge/license-MIT-2563eb'), 'MIT license'],
      ['https://www.npmjs.com/package/koder-cli', shield('npm/v/koder-cli?color=2563eb'), 'Version in npm'],
      ['https://www.npmjs.com/package/koder-cli', shield('npm/dm/koder-cli?color=2563eb'), 'Downloads from npm'],
      ['#install', shield('badge/node-%E2%89%A5%2022.20-2563eb'), 'Node.js 22.20 or newer'],
      ['docs/doctor.md', 'assets/badges/doctor.svg', 'Score of this repository in koder doctor'],
    ],
    [
      [`${REPOSITORY}/stargazers`, shield('github/stars/Koder-SpA/koder?color=52525b'), 'Stars in GitHub'],
      [`${REPOSITORY}/forks`, shield('github/forks/Koder-SpA/koder?color=52525b'), 'Forks in GitHub'],
      [`${REPOSITORY}/graphs/contributors`, shield('github/contributors/Koder-SpA/koder?color=52525b'), 'Contributors in GitHub'],
      ['https://www.koderspa.com', shield('badge/website-koderspa.com-52525b'), 'Website of Koder SpA'],
    ],
  ]
  return rows.map((row) => `<p align="center">\n${row.map(([href, src, alt]) => `<a href="${href}"><img src="${src.replaceAll('&', '&amp;')}" alt="${alt}" /></a>`).join('\n')}\n</p>`).join('\n\n')
}

function pills(): string {
  const items = frameworks.map(({ id, name }) => {
    const image = picture((mode) => pillPath(id, mode), `height="32" alt="${name}"`)
    const url = BRANDS[id]?.url
    return url ? `<a href="${url}">${image}</a>` : image
  })
  return `<p align="center">\n${items.join('\n')}\n</p>`
}

function table(cells: string[], columns: number): string {
  const rows: string[] = []
  for (let index = 0; index < cells.length; index += columns) rows.push(`<tr>\n${cells.slice(index, index + columns).join('\n')}\n</tr>`)
  return `<div align="center">\n<table>\n${rows.join('\n')}\n</table>\n</div>`
}

function cards(): string {
  const items: [Icon, string, string, string][] = [
    ['docs', 'docs/agents/README.md', 'Documentation', '<sub>A guide for each agent</sub>'],
    ['contribute', 'CONTRIBUTING.md', 'Contribute', '<sub>Add an agent, a framework or a rule</sub>'],
    // scripts/launch.sh turns Discussions on when the repository becomes public.
    ['support', `${REPOSITORY}/discussions`, 'Community', '<sub>Questions and ideas</sub><br />\n<a href="TROUBLESHOOTING.md"><sub>Common errors and how to fix them</sub></a>'],
  ]
  return table(
    items.map(([name, href, title, text]) => `<td align="center" width="33%">\n<a href="${href}">${picture((mode) => iconPath(name, mode), 'height="32" alt=""')}<br /><strong>${title}</strong></a><br />\n${text}\n</td>`),
    3,
  )
}

function grid(items: { id: string; name: string; status: string }[], columns: number): string {
  const cells = items.map(({ id, name, status }) => {
    const size = BRANDS[id]?.size
    const image = hasLogo(id) ? picture((mode) => logoPath(id, mode), `${size ? `width="${size.width}" height="${size.height}"` : 'height="40"'} alt="${name}"`) : picture((mode) => iconPath('terminal', mode), 'height="40" alt=""')
    const url = BRANDS[id]?.url
    return `<td align="center" width="${Math.floor(100 / columns)}%">\n${url ? `<a href="${url}">${image}</a>` : image}<br /><br />\n<strong>${name}</strong><br />\n<sub>${status}</sub>\n</td>`
  })
  return table(cells, columns)
}

const agentGrid = (): string => grid(adapters.map(({ id, name }) => ({ id, name, status: DOCUMENTED })), 4)
const frameworkGrid = (): string => grid(frameworks.map(({ id, name }) => ({ id, name, status: TESTED.has(id) ? VERIFIED : DOCS_ONLY })), 5)

const mark = (value: unknown): string => (value ? '✓' : '')

function agentTable(): string {
  const rows = adapters.map((adapter) => {
    const { roles, rules, mcp } = describePieces(adapter)
    return `| ${adapter.name} | \`${adapter.id}\` | ${mark(roles)} | \`${adapter.startsFeature}\` | ${mark(rules)} | ${mark(mcp)} | [${DOCUMENTED}](docs/agents/${adapter.id}.md) |`
  })
  return `| Agent | Id | Roles | Workflow | Path rules | MCP | Guide |\n|---|---|:-:|---|:-:|:-:|---|\n${rows.join('\n')}`
}

function frameworkTable(): string {
  const rows = frameworks.map((preset) => {
    const { id, name, mcp, generator } = preset
    const official = frameworkSource(preset)?.source
    const source = official ? `[\`${official}\`](https://github.com/${official})` : ''
    return `| ${name} | \`${id}\` | ${mark(generator)} | ${source} | ${mcp.map((server) => `\`${server.name}\``).join(', ')} |`
  })
  return `| Framework | Id | \`koder new\` | Official skills | MCP |\n|---|---|:-:|---|---|\n${rows.join('\n')}`
}

function counts(): string {
  const harness = loadHarness(presets.find(({ id }) => id === 'nextjs')!)
  const names = (items: { name: string }[]): string => items.map(({ name }) => `\`${name}\``).join(', ')
  const rows: [string, number, string][] = [
    ['Agents', adapters.length, 'Instructions, roles, workflows and MCP servers in the format of each one'],
    ['Frameworks', frameworks.length, 'Its official generator, its conventions and its real commands'],
    ['Languages', ecosystems.length, ecosystems.map(({ name }) => name).join(', ')],
    ['Rules of `koder doctor`', Object.keys(RULES).length, 'Each problem says exactly what to change'],
    ['Official skills', new Set(presets.flatMap(({ skills }) => skills.flatMap(({ source, names, company }) => (company ? [] : names).map((name) => `${source}/${name}`)))).size, 'Recommended for your framework, and only from its own authors'],
    ['Roles', harness.roles.length, names(harness.roles)],
    ['Workflows', harness.workflows.length, names(harness.workflows)],
  ]
  return `| Included | Count | What it gives you |\n|---|--:|---|\n${rows.map((row) => `| ${row.join(' | ')} |`).join('\n')}`
}

function scores(): string {
  const session = readSession()
  const [before, after] = [session.reports.before, session.reports.after].map(plain).map((text) => {
    const [, score, label] = /(\d+\/100)\s+[█░]+\s+(.+)/.exec(text) ?? []
    const [, errors, warnings] = /(\d+) errors?, (\d+) warnings?/.exec(text) ?? []
    if (!score || !label || !errors || !warnings) throw new Error('assets/hero/session.json has no report. Run "pnpm hero".')
    return `**${score}** | \`${label.trim()}\` | ${errors} | ${warnings} |`
  })
  return `| | Score | Label | Errors | Warnings |\n|---|--:|---|--:|--:|\n| Before | ${before}\n| After | ${after}`
}

/** Star History has no data of a private repository. Remove the comment marks when it is public. */
function starHistory(): string {
  const chart = 'https://api.star-history.com/svg?repos=Koder-SpA/koder&amp;type=Date'
  return `<!-- Uncomment in scripts/readme/blocks.ts when the repository is public.
<p align="center">
<a href="https://www.star-history.com/#Koder-SpA/koder&amp;Date"><picture><source media="(prefers-color-scheme: dark)" srcset="${chart}&amp;theme=dark" /><img src="${chart}" width="100%" alt="Star history of koder" /></picture></a>
</p>
-->`
}

export const blocks: Record<string, () => string> = {
  banner,
  languages: () => languageBar('en'),
  badges,
  pills,
  cards,
  scores,
  counts,
  'agent-grid': agentGrid,
  'agent-table': agentTable,
  'framework-grid': frameworkGrid,
  'framework-table': frameworkTable,
  'star-history': starHistory,
}

/** Line of brands.ts that shows the logo of a brand, counted from 1. */
export function logoLine(id: string): number {
  const lines = readFileSync(join(packageRoot(), BRANDS_FILE), 'utf8').split('\n')
  const start = lines.findIndex((line) => line === `  ${id}: {` || line === `  '${id}': {`)
  return lines.findIndex((line, index) => index > start && line.startsWith('    logo: ')) + 1
}
const BRANDS_FILE = 'scripts/readme/brands.ts'

export function sources(): string {
  const all = [...frameworks, ...adapters]
  const cell = (text: string): string => text.replaceAll(/https:\/\/[^\s,)]+/g, '<$&>')
  const guide = (id: string): string => (BRANDS[id]?.guide ? `<${BRANDS[id].guide}>` : 'Not found')
  const withLogo = all.filter(({ id }) => hasLogo(id))
  const shown = withLogo.map(({ id, name }) => `| ${name} | \`${id}\` | ${cell(BRANDS[id]!.logo!.source)} | ${BRANDS[id]!.logo!.license} | ${guide(id)} | ${BRANDS[id]!.notes} |`)
  const unapproved = withLogo.filter(({ id }) => BRANDS[id]!.logo!.withoutApproval).map(({ name }) => name)
  const removal = withLogo.map(({ id, name }) => `| ${name} | ${MODES.map((mode) => `\`${logoPath(id, mode).split('/').pop()}\``).join(', ')} | ${logoLine(id)} |`)
  const named = all.filter(({ id }) => !hasLogo(id)).map(({ id, name }) => `| ${name} | \`${id}\` | ${guide(id)} | ${BRANDS[id]?.notes ?? 'Nobody has checked its rules yet.'} |`)
  return `<!-- Generated from ${BRANDS_FILE} by "pnpm readme". Do not edit. -->

# Sources of the logos

Logos are trademarks of their respective owners; used only to indicate compatibility. The MIT license of koder does not cover them, and their owners do not sponsor or endorse koder. We downloaded the files and read the rules of each brand on 2026-12-26. This is our reading of them and not legal advice.

If you own one of these brands and want a change, [open an issue](https://github.com/Koder-SpA/koder/issues) and we will make it.

## Logos that we show

Each one has a file for light backgrounds and another for dark ones. They are the same file when the official one works on both. SVGO made some of them smaller, which does not change how they look.

| Name | Id | Source | License | Rules of the brand | Notes |
|---|---|---|---|---|---|
${shown.join('\n')}
${
  unapproved.length
    ? `
## Shown without approval

**The owners of these brands have not approved this use**: ${unapproved.join(', ')}. Their rules ask for permission, or allow only the name in text. The owner of koder decided on 2026-12-26 to show the logos anyway, only to say that koder works with each product.
`
    : ''
}
## Remove a logo

If the owner of a brand asks for it, do it the same day:

1. Delete its two files in this folder.
2. Delete its line in [\`${BRANDS_FILE}\`](../../${BRANDS_FILE}). It starts with \`logo:\`.
3. Run \`pnpm readme\` and \`pnpm test:unit\`, and merge the result. The README in every language goes back to the name with a generic icon.

| Name | Files | Line |
|---|---|--:|
${removal.join('\n')}
${
  named.length
    ? `
## Names in text

These have no logo in the README.

| Name | Id | Rules of the brand | Reason |
|---|---|---|---|
${named.join('\n')}
`
    : ''
}
## Add a logo

1. Read the rules of the brand. If they do not allow showing compatibility, ask the owner of koder before you add it, and set \`withoutApproval\`.
2. Save the official files as \`<id>-light.svg\` and \`<id>-dark.svg\` in this folder. Do not draw, recolor or combine a logo.
3. Add the source, the license and the notes to \`${BRANDS_FILE}\`, and run \`pnpm readme\`.
`
}
