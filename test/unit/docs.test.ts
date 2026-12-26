import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { adapters } from '../../src/agents/index.js'
import { RULES, type RuleInfo } from '../../src/doctor/rules.js'
import { MANIFEST_PATH } from '../../src/harness/manifest.js'
import { koderVersion, packageRoot } from '../../src/lib/package-info.js'
import { agentDocs } from '../../scripts/agent-docs.js'
import { badge } from '../../scripts/badge.js'
import { examples } from '../../scripts/examples.js'
import { staleFiles } from '../../scripts/generated.js'
import { readme, readmeProblems } from '../../scripts/readme.js'
import { hero, logoPath, MODES } from '../../scripts/readme/art.js'
import { frameworks, hasLogo } from '../../scripts/readme/blocks.js'
import { BRANDS } from '../../scripts/readme/brands.js'
import { pageProblems } from '../../scripts/readme/links.js'
import { catalogProblems, structure, texts, translated } from '../../scripts/readme/translate.js'
import { read, tempProject } from '../helpers.js'

function doctorDocs(): string {
  const rows = Object.entries<RuleInfo>(RULES).map(([id, rule]) => `| \`${id}\` | ${rule.severity} | ${rule.penalty} | ${rule.summary} |`)
  return `# koder doctor rules

The score starts at 100. The first finding of a rule subtracts its points. More findings of the same rule subtract more, but never over twice the points. A project with a credential in its agent configuration gets 40 at most.

| Score | Label |
|---|---|
| 90 to 100 | Ready |
| 75 to 89 | Good |
| 50 to 74 | Needs work |
| 0 to 49 | Not ready |

| Rule | Severity | Points | What it means |
|---|---|--:|---|
${rows.join('\n')}

\`koder doctor --json\` prints the same findings in [a documented format](schemas.md).

This file is generated from \`src/doctor/rules.ts\`. Run \`pnpm test -u\` to update it.
`
}

it('documents every doctor rule', async () => {
  await expect(doctorDocs()).toMatchFileSnapshot(join(packageRoot(), 'docs/doctor.md'))
})

it.each([agentDocs, badge, examples, readme])('%o is up to date', (generate) => {
  const generated = generate()
  expect(staleFiles(generated), `Run "pnpm ${generated.command}"`).toEqual([])
})

it('finds files that are missing, changed or left over', () => {
  const root = tempProject({ 'docs/same.md': 'a', 'docs/changed.md': 'b', 'docs/old.md': 'c' })
  const files = { 'docs/same.md': 'a', 'docs/changed.md': 'x', 'docs/new.md': 'y' }
  expect(staleFiles({ command: 'x', folder: 'docs', files }, root)).toEqual(['docs/changed.md', 'docs/new.md', 'docs/old.md'])
})

it('has a changelog entry for the version of the package', () => {
  expect(read(packageRoot(), 'CHANGELOG.md')).toContain(`## [${koderVersion()}]`)
})

it('explains only messages that exist', () => {
  const FOREIGN = ["does not provide an export named 'styleText'", 'EBADDEVENGINES']
  const source = readdirSync(join(packageRoot(), 'src'), { recursive: true, encoding: 'utf8' })
    .filter((path) => path.endsWith('.ts'))
    .map((path) => read(packageRoot(), `src/${path}`))
    .join('\n')
    .replaceAll('${MANIFEST_PATH}', MANIFEST_PATH)
  const titles = [...read(packageRoot(), 'TROUBLESHOOTING.md').matchAll(/^### `(.+)`$/gm)].map((match) => match[1]!)
  expect(titles.length).toBeGreaterThan(10)
  expect(titles.filter((title) => !FOREIGN.includes(title) && !source.includes(title))).toEqual([])
})

it('uses a version of Node.js that the package accepts', () => {
  const minimum = Number(/\d+/.exec(JSON.parse(read(packageRoot(), 'package.json')).engines.node)?.[0])
  expect(Number(read(packageRoot(), '.node-version'))).toBeGreaterThanOrEqual(minimum)
})

it('lists every agent in the README', () => {
  const readme = read(packageRoot(), 'README.md')
  for (const { id, name } of adapters) expect(readme).toContain(`| ${name} | \`${id}\` |`)
})

describe('the README', () => {
  const english = read(packageRoot(), 'README.md')

  it('has complete translations and no broken links', () => {
    expect(readmeProblems()).toEqual([])
  })

  it('has two versions of each logo, and none of a brand that does not allow it', () => {
    for (const [id, { logo }] of Object.entries(BRANDS)) {
      for (const mode of MODES) expect(existsSync(join(packageRoot(), logoPath(id, mode))), id).toBe(logo !== undefined)
      expect([...frameworks, ...adapters].some((item) => item.id === id), id).toBe(true)
    }
    expect(hasLogo('a-new-agent')).toBe(false)
  })

  it('finds a translation that is not up to date', () => {
    const catalog = Object.fromEntries(texts(english).map((text) => [text, text]))
    expect(catalogProblems(english, catalog)).toEqual([])
    expect(catalogProblems(`${english}\nA new line.\n`, catalog)).toEqual(['not translated: A new line.'])
    expect(catalogProblems(english, { ...catalog, Old: 'Old' })).toEqual(['not in the English README: Old'])
    const withLink = texts(english).find((text) => text.includes(']('))!
    expect(catalogProblems(english, { ...catalog, [withLink]: 'No link' })).toEqual([`different code or links: ${withLink}`])
  })

  it('moves the links of a translation and keeps the same structure', () => {
    const page = '# Title\n\nSee [this](docs/doctor.md) and `code`.\n\n```bash\nnpx koder\n```\n'
    const result = translated(page, 'es', { Title: 'Título', 'See [this](docs/doctor.md) and `code`.': 'Mira [esto](docs/doctor.md) y `code`.' })
    expect(result).toContain('# Título')
    expect(result).toContain('[esto](../doctor.md)')
    expect(structure(result, 'docs/es')).toEqual(structure(page))
    expect(structure(result.replace('npx koder', 'npx other'), 'docs/es')).not.toEqual(structure(page))
  })

  it('writes Arabic from right to left, except the code and the alerts', () => {
    const page = 'Use `one`, `two` and `.koder/backup`.\n\n> [!NOTE]\n> Text\n\n```bash\nnpx koder\n```\n'
    expect(translated(page, 'ar', {}, true)).toContain(
      '<div dir="rtl">\n\nUse `one`, `two` and <code dir="ltr">.koder/backup</code>.\n\n\n</div>\n\n> [!NOTE]\n> Text\n\n<div dir="rtl">\n\n\n<div dir="ltr">\n\n```bash\nnpx koder\n```\n\n</div>',
    )
  })

  it('finds broken links, anchors and images without a description', () => {
    expect(pageProblems('README.md', '[a](LICENSE) [b](#title) [c](docs/doctor.md#koder-doctor-rules)\n\n# Title\n')).toEqual([])
    expect(pageProblems('README.md', '[a](missing.md) [b](#nothing) <img src="LICENSE" />')).toEqual(['broken link: missing.md', 'broken link: #nothing', 'image without alt: <img src="LICENSE" />'])
  })

  it('draws only text that the CLI printed', () => {
    const session = { koder: '0.0.0', steps: ['doctor', 'add', 'doctor'].map((name) => ({ command: `npx koder ${name}`, output: `\n  \u001b[1m${name}\u001b[22m <ok>\n` })) }
    const image = hero('dark', 'Tagline', session)
    expect(image).toContain('<tspan font-weight="700">add</tspan> &lt;ok&gt;')
    expect(image).toContain('prefers-reduced-motion')
  })
})
