import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { adapters } from '../../src/agents/index.js'
import { RULES, type RuleInfo } from '../../src/doctor/rules.js'
import { MANIFEST_PATH } from '../../src/harness/manifest.js'
import { koderVersion, packageRoot } from '../../src/lib/package-info.js'
import { agentDocs } from '../../scripts/agent-docs.js'
import { badge } from '../../scripts/badge.js'
import { examples } from '../../scripts/examples.js'
import { staleFiles } from '../../scripts/generated.js'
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

it.each([agentDocs, badge, examples])('%o is up to date', (generate) => {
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
