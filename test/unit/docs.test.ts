import { join } from 'node:path'
import { expect, it } from 'vitest'
import { adapters } from '../../src/agents/index.js'
import { RULES, type RuleInfo } from '../../src/doctor/rules.js'
import { packageRoot } from '../../src/lib/package-info.js'
import { read } from '../helpers.js'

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

This file is generated from \`src/doctor/rules.ts\`. Run \`pnpm test -u\` to update it.
`
}

it('documents every doctor rule', async () => {
  await expect(doctorDocs()).toMatchFileSnapshot(join(packageRoot(), 'docs/doctor.md'))
})

it('lists every agent in the README', () => {
  const readme = read(packageRoot(), 'README.md')
  for (const { id, name } of adapters) expect(readme).toContain(`| ${name} | \`${id}\` |`)
})
