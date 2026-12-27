import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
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
import { mcpDocs } from '../../scripts/mcp-docs.js'
import { readme, readmeProblems } from '../../scripts/readme.js'
import { hero, logoPath, MODES, pill, readSession, timeline } from '../../scripts/readme/art.js'
import { blocks, frameworks, hasLogo, logoLine, sources } from '../../scripts/readme/blocks.js'
import { BRANDS } from '../../scripts/readme/brands.js'
import { pageProblems } from '../../scripts/readme/links.js'
import { COLUMNS, ROWS, Terminal } from '../../scripts/readme/terminal.js'
import { catalogProblems, structure, texts, translated } from '../../scripts/readme/translate.js'
import { read, tempProject } from '../helpers.js'

function doctorDocs(): string {
  const rows = Object.entries<RuleInfo>(RULES).map(([id, rule]) => `| \`${id}\` | ${rule.severity} | ${rule.penalty} | ${rule.summary} |`)
  return `# koder doctor rules

The score starts at 100. The first finding of a rule subtracts its points. More findings of the same rule subtract more, but never over twice the points. A project with a credential in its agent configuration gets 40 at most, and one without instructions for agents also gets 40 at most, because nothing else that it has tells them how to work.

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

it.each([agentDocs, mcpDocs, badge, examples, readme])('%o is up to date', (generate) => {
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

  it('shows the files of the brands that ask for no changes as they were published', () => {
    const HASHES: Record<string, string[]> = {
      'claude-code': ['d8a00c51cd1a31e8', '809cf3443fa244db'],
      codex: ['0d15dceb9175fe97', '35ac6b6fabbe00c1'],
      'gemini-cli': ['351e9f5b1bf863d7', '351e9f5b1bf863d7'],
      'antigravity-cli': ['5702c3b196363948', '5702c3b196363948'],
      'kiro-cli': ['774cbc1c7ecec8c9', '774cbc1c7ecec8c9'],
      'qwen-code': ['24156c849c912450', '24156c849c912450'],
      'mistral-vibe': ['66ceaf186f2075da', '66ceaf186f2075da'],
      go: ['c89d8c4a31dd4f64', 'c89d8c4a31dd4f64'],
      'spring-boot': ['8f9ccd66abde74dd', '8f9ccd66abde74dd'],
      'kotlin-multiplatform': ['08f81184eb1c2fc7', '08f81184eb1c2fc7'],
      'swift-ios': ['5690f4c8ddd13c8c', '5690f4c8ddd13c8c'],
      'swift-package': ['5690f4c8ddd13c8c', '5690f4c8ddd13c8c'],
      trae: ['49d523938a22af5a', '49d523938a22af5a'],
      codebuddy: ['149baa45b9f9370c', '149baa45b9f9370c'],
    }
    for (const [id, hashes] of Object.entries(HASHES)) {
      // A logo that was removed has no files to compare.
      if (!hasLogo(id)) continue
      expect(MODES.map((mode) => createHash('sha256').update(readFileSync(join(packageRoot(), logoPath(id, mode)))).digest('hex').slice(0, 16)), id).toEqual(hashes)
    }
    for (const [id, { logo }] of Object.entries(BRANDS)) if (logo?.withoutApproval) expect(HASHES, id).toHaveProperty([id])
  })

  it.each(Object.keys(BRANDS))('can remove the logo of %s with one line', (id) => {
    const brand = BRANDS[id]!
    const { logo } = brand
    const text = (): string => ['agent-grid', 'framework-grid'].map((name) => blocks[name]!()).join('\n')
    if (logo) {
      expect(read(packageRoot(), 'scripts/readme/brands.ts').split('\n')[logoLine(id) - 1]).toContain(logo.license)
      expect(text()).toContain(`logos/${id}-light.`)
    }
    try {
      delete brand.logo
      for (const mode of MODES) expect(text()).not.toContain(`logos/${id}-${mode}.`)
      expect(sources()).toContain('## Names in text')
    } finally {
      if (logo) brand.logo = logo
    }
  })

  it('scales a logo that has a size but no viewBox', () => {
    expect(read(packageRoot(), logoPath('react-native', 'light'))).not.toContain('viewBox')
    expect(pill('React Native', 'light', { id: 'react-native', wordmark: false })).toContain('height="24" viewBox="0 0 112 102"')
  })

  it('does not suggest that a brand supports koder', () => {
    expect(english).toContain('Logos are trademarks of their respective owners; used only to indicate compatibility.')
    // The notice denies any relation, so it is the only sentence that may use one of these words.
    const notice = 'It is not affiliated with, endorsed by, or connected to other projects or products named Koder, including aixplain/koder and koder.ai.'
    expect(english.split(notice)).toHaveLength(2)
    expect(read(packageRoot(), 'NOTICE')).toContain(notice)
    expect(english.replace(notice, '')).not.toMatch(/partner|certified|endorsed|sponsored by|approved by/i)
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
    const page = '# Title\n\nSee [this](docs/doctor.md) and `code`.\n\n```bash\nnpx koder-cli\n```\n'
    const result = translated(page, 'es', { Title: 'Título', 'See [this](docs/doctor.md) and `code`.': 'Mira [esto](docs/doctor.md) y `code`.' })
    expect(result).toContain('# Título')
    expect(result).toContain('[esto](../doctor.md)')
    expect(structure(result, 'docs/es')).toEqual(structure(page))
    expect(structure(result.replace('npx koder-cli', 'npx other'), 'docs/es')).not.toEqual(structure(page))
  })

  it('writes Arabic from right to left, except the code and the alerts', () => {
    const page = 'Use `one`, `two` and `.koder/backup`.\n\n> [!NOTE]\n> Text\n\n```bash\nnpx koder-cli\n```\n'
    expect(translated(page, 'ar', {}, true)).toContain(
      '<div dir="rtl">\n\nUse `one`, `two` and <code dir="ltr">.koder/backup</code>.\n\n\n</div>\n\n> [!NOTE]\n> Text\n\n<div dir="rtl">\n\n\n<div dir="ltr">\n\n```bash\nnpx koder-cli\n```\n\n</div>',
    )
  })

  it('finds broken links, anchors and images without a description', () => {
    expect(pageProblems('README.md', '[a](LICENSE) [b](#title) [c](docs/doctor.md#koder-doctor-rules)\n\n# Title\n')).toEqual([])
    expect(pageProblems('README.md', '[a](missing.md) [b](#nothing) <img src="LICENSE" />')).toEqual(['broken link: missing.md', 'broken link: #nothing', 'image without alt: <img src="LICENSE" />'])
  })

  it('draws only text that the CLI printed', () => {
    const output = (name: string): string => `\n  \u001b[1m${name}\u001b[22m <ok>\n`
    const session = {
      koder: '0.0.0',
      reports: { before: '', after: '' },
      steps: ['doctor', 'add', 'doctor'].map((name) => ({ command: `npx koder-cli ${name}`, frames: [{ key: '', output: output(name) }] })),
    }
    const image = hero('dark', 'Tagline', session)
    expect(image).toMatch(/<tspan x="[\d.]+" font-weight="700">add<\/tspan><tspan x="[\d.]+">&lt;ok&gt;<\/tspan>/)
    expect(image).toContain('prefers-reduced-motion')
  })

  it('leaves time to read each screen of the banner', () => {
    const { scenes, seconds } = timeline(readSession())
    const shots = scenes.flatMap((scene) => scene.shots.map((shot, index) => ({ ...shot, to: scene.shots[index + 1]?.from ?? scene.to })))
    const texts = shots.map(({ lines }) => lines.map((line) => Array.from(line, (cell) => cell?.char ?? ' ').join('')).join('\n'))
    for (const question of ['What do you want to do?', 'Which framework?', 'Which coding agents', 'Official skills of Next.js']) {
      const on = shots.filter((_, index) => texts[index]!.includes(`◆  ${question}`))
      expect(on.at(-1)!.to - on[0]!.from, question).toBeGreaterThan(3)
    }
    const last = shots.at(-1)!
    expect(texts.at(-1)).toMatch(/\d+\/100/)
    expect(last.lines.length, 'the last screen fits').toBeLessThanOrEqual(ROWS + 1)
    expect(seconds - last.from).toBeGreaterThanOrEqual(8)
  })

  it('moves the cursor and wraps like a terminal', () => {
    const terminal = new Terminal(0)
    const text = (): string[] => terminal.lines.map((line) => Array.from(line, (cell) => cell?.char ?? ' ').join(''))
    terminal.write('one\ntwo\nthree\n\u001b[999D\u001b[2A\u001b[J2\n')
    expect(text()).toEqual(['one', '2', ''])
    terminal.write('x'.repeat(COLUMNS + 1))
    expect(text().slice(2)).toEqual(['x'.repeat(COLUMNS), 'x'])
    terminal.write('\n'.repeat(ROWS))
    expect(terminal.scroll).toBe(terminal.lines.length - ROWS)
    expect(() => terminal.write('\u001b[2T')).toThrow('does not know')
  })
})
