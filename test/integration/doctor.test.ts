import { mkdirSync, rmSync, symlinkSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { doctor } from '../../src/commands/doctor.js'
import { badgeSvg } from '../../src/doctor/badge.js'
import { diagnose } from '../../src/doctor/index.js'
import { formatReport } from '../../src/doctor/report.js'
import { RULES, finding, type RuleId } from '../../src/doctor/rules.js'
import { score } from '../../src/doctor/score.js'
import type { Command } from '../../src/lib/exec.js'
import { fakeSkills, read, runAdd, snapshot, tempDir, tempProject, writeFiles } from '../helpers.js'

const PACKAGE = {
  name: 'shop',
  scripts: { dev: 'nest start', lint: 'oxlint', test: 'vitest run', typecheck: 'tsc --noEmit' },
  dependencies: { '@nestjs/core': '^12.0.0' },
  devDependencies: { typescript: '^6' },
}
// Built at run time so that secret scanners do not flag this file.
const TOKEN = ['ghp', 'aB3dE5fG7hJ9kL2mN4pQ6rS8tU1vW3xY5zA7'].join('_')

let output = ''
beforeEach(() => {
  output = ''
  vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
    output += String(chunk)
    return true
  })
})

const rules = (root: string): RuleId[] => diagnose(root).findings.map((item) => item.rule)

async function goodProject(): Promise<string> {
  const root = tempProject({ 'package.json': JSON.stringify(PACKAGE) })
  const run = async ({ args }: Command): Promise<number> => (fakeSkills(root, args), 0)
  await runAdd(root, { agents: ['claude-code', 'codex', 'gemini-cli'], skills: true, run })
  writeFiles(root, { 'AGENTS.md': read(root, 'AGENTS.md').replace(/<!-- koder:todo -->\n.*/, 'Sells things online to small shops.') })
  return root
}

describe('a good project', () => {
  it('gets 100 and no findings', async () => {
    const report = diagnose(await goodProject())
    expect(report.findings).toEqual([])
    expect(report).toMatchObject({ score: 100, label: 'Ready', framework: 'nestjs' })
  })

  it('is only read', async () => {
    const root = await goodProject()
    const before = snapshot(root)
    await doctor({ path: root, format: 'text', codeHealth: false })
    expect(snapshot(root)).toEqual(before)
  })

  it('reports drift from the official harness', async () => {
    const root = await goodProject()
    rmSync(join(root, '.claude/agents/leader.md'))
    writeFiles(root, { '.claude/agents/reviewer.md': `${read(root, '.claude/agents/reviewer.md')}\nOur step.\n` })
    const manifest = JSON.parse(read(root, '.koder/harness.json'))
    // Pretend that the accepted version of this file was an older one.
    const old = '---\nname: implementer\ndescription: Old text.\n---\n\nOld.\n'
    const { hash } = await import('../../src/lib/text.js')
    manifest.files['.claude/agents/implementer.md'] = hash(old.trim())
    writeFiles(root, { '.koder/harness.json': JSON.stringify(manifest), '.claude/agents/implementer.md': old })
    expect(diagnose(root).findings.map((item) => [item.rule, item.file])).toEqual([
      ['harness/missing', '.claude/agents/leader.md'],
      ['harness/outdated', '.claude/agents/implementer.md'],
      ['harness/customized', '.claude/agents/reviewer.md'],
    ])
  })
})

describe('a bad project', () => {
  const root = tempProject({
    'package.json': JSON.stringify({ ...PACKAGE, scripts: { test: 'echo "Error: no test specified" && exit 1' } }),
    'AGENTS.md': '# Rules\n\nBe good.\n',
    'CLAUDE.md': 'Write clean code.\n@docs/missing.md\n',
    '.mcp.json': `{"mcpServers":{"a":{"command":"npx","args":["-y","some-mcp"],"env":{"T":"${TOKEN}"}},"b":{}}}`,
    '.claude/settings.json': '{ nope',
    '.claude/agents/empty.md': 'No frontmatter',
    '.claude/agents/loose.md': '---\nname: loose\ndescription: Use first: then stop\n---\n',
    '.claude/skills/next-thing/SKILL.md': '---\nname: other\ndescription: x\n---\n',
    '.claude/skills/empty/notes.md': 'x',
    '.claude/.env': 'A=b',
    '.codex/agents/broken.toml': 'name = ',
    '.gemini/settings.json': `{"note":"/Users/${'some'}one/projects"}`,
  })
  symlinkSync('../../.agents/skills/gone', join(root, '.claude/skills/gone'))

  it('finds each problem', () => {
    const expected: RuleId[] = [
      'instructions/empty', 'instructions/not-imported', 'instructions/not-loaded', 'instructions/broken-import', 'instructions/generic',
      'scripts/no-test', 'scripts/no-lint', 'scripts/no-typecheck',
      'skills/invalid', 'skills/no-framework', 'skills/unrelated',
      'workflow/invalid-agent', 'workflow/loose-yaml', 'config/invalid', 'mcp/invalid', 'mcp/unpinned',
      'secrets/token', 'secrets/env-file', 'secrets/personal-path',
      'gitignore/local-settings', 'gitignore/env', 'harness/not-installed',
    ]
    expect([...new Set(rules(root))].sort()).toEqual(expected.sort())
    expect(diagnose(root).score).toBe(0)
  })

  it('explains every finding, ordered by severity', () => {
    const { findings } = diagnose(root)
    for (const item of findings) {
      expect(item.message, item.rule).toBeTruthy()
      expect(item.fix, item.rule).toBeTruthy()
    }
    const order = findings.map((item) => ['error', 'warning', 'info'].indexOf(item.severity))
    expect(order).toEqual([...order].sort())
  })

  it('never prints the credential', () => {
    const report = diagnose(root)
    expect(JSON.stringify(report)).not.toContain(TOKEN)
    expect(formatReport(report)).not.toContain(TOKEN)
  })
})

describe('false positives', () => {
  it('has nothing to say about an empty folder except the basics', () => {
    expect(rules(tempProject()).sort()).toEqual(['harness/not-installed', 'instructions/missing', 'scripts/no-lint', 'scripts/no-test', 'workflow/none'])
  })

  it('does not ask for commands that the instructions of an unknown language can name', () => {
    expect(rules(tempProject({ 'Cargo.toml': '', 'AGENTS.md': 'Run `cargo test`.\n' })).filter((rule) => rule.startsWith('scripts/'))).toEqual([])
  })

  it('ignores example credentials and example paths', () => {
    const root = tempProject({
      '.claude/skills/x/SKILL.md': '---\nname: x\ndescription: x\n---\nsk-xxxxxxxxxxxxxxxxxxxxxxxxxxxx postgres://user:password@host/db /Users/me/app Bearer ${TOKEN}',
    })
    expect(rules(root).filter((rule) => rule.startsWith('secrets/'))).toEqual([])
  })

  it('does not report secrets in files that Git ignores', () => {
    const root = tempProject({ '.gitignore': '.claude/settings.local.json\n', '.claude/settings.local.json': `{"env":{"T":"${TOKEN}"}}` })
    expect(rules(root)).not.toContain('secrets/token')
  })

  it('accepts a symlink from CLAUDE.md to AGENTS.md', () => {
    const root = tempProject({ 'AGENTS.md': '# x\n' })
    symlinkSync('AGENTS.md', join(root, 'CLAUDE.md'))
    expect(rules(root)).not.toContain('instructions/not-imported')
  })

  // https://code.claude.com/docs/en/memory#import-additional-files, and checked with Claude Code 2.1.358.
  it.each([
    ['See @AGENTS.md for the rules.', true],
    ['Follow the rules in @./AGENTS.md.', true],
    ['Read **@AGENTS.md** first.', true],
    ['Read `@AGENTS.md` first.', false],
    ['Read "@AGENTS.md" first.', false],
    ['Read (@AGENTS.md) first.', false],
    ['Write to me@AGENTS.md or see @AGENTS.md.bak', false],
    ['See @docs/AGENTS.md', false],
    ['```md\nSee @AGENTS.md here\n```', false],
    ['- Example:\n\n  ```md\n  See @AGENTS.md here\n  ```', false],
  ])('knows if CLAUDE.md imports AGENTS.md: %j', (text, imported) => {
    const found = rules(tempProject({ 'AGENTS.md': '# x\n', 'CLAUDE.md': `${text}\n` }))
    expect(found.includes('instructions/not-imported')).toBe(!imported)
    expect(found).not.toContain('instructions/broken-import')
  })

  // https://docs.astro.build/en/reference/cli-reference/#--background
  it.each([
    ['```\nastro dev --background\n```', true],
    ['```bash\n$ astro dev # http://localhost:4321\n```', true],
    ['```\nastro dev stop\n```', false],
    ['```\nastro dev-tools\n```', false],
    ['```\nastro\n```', false],
    ['This block is written by `astro dev`.', false],
  ])('knows if the instructions name the command of a script: %j', (text, named) => {
    const root = tempProject({ 'package.json': '{"scripts":{"dev":"astro dev","astro":"astro"},"dependencies":{"astro":"^7.0.0"}}', 'AGENTS.md': `${text}\n` })
    expect(rules(root).includes('instructions/generic')).toBe(!named)
  })

  it('does not read imports inside code', () => {
    const root = tempProject({ 'AGENTS.md': '# x\n\n```md\n@docs/example.md\n```\n' })
    expect(rules(root)).not.toContain('instructions/broken-import')
  })

  it('uses the .gitignore of a parent repository', () => {
    const repo = tempProject({ '.gitignore': '.env*\nsettings.local.json\nCLAUDE.local.md\n', 'apps/api/package.json': '{}', 'apps/api/.claude/x.md': '' })
    mkdirSync(join(repo, '.git'))
    expect(rules(join(repo, 'apps/api')).filter((rule) => rule.startsWith('gitignore/'))).toEqual([])
  })

  it('accepts pinned MCP servers and both OpenCode formats', () => {
    const root = tempProject({
      'opencode.json': '{"mcp":{"old":{"type":"local","command":["npx","-y","@scope/mcp@1.2.3"]},"servers":{"new":{"type":"remote","url":"https://example.com"}}}}',
    })
    expect(rules(root).filter((rule) => rule.startsWith('mcp/'))).toEqual([])
  })
})

describe('score', () => {
  const many = (rule: RuleId, count: number) => Array.from({ length: count }, () => finding(rule, null, 'm', 'f'))

  it.each([['db@<3', 'db'], ['@org/db@latest', '@org/db'], ['@org/db', '@org/db'], ['db', 'db']])('suggests a valid version for %s', (wanted, name) => {
    const root = tempProject({ '.mcp.json': JSON.stringify({ mcpServers: { db: { command: 'npx', args: ['-y', wanted] } } }) })
    expect(diagnose(root).findings.find(({ rule }) => rule === 'mcp/unpinned')?.fix).toBe(`Pin it, for example ${name}@1.2.3.`)
  })

  // Nothing to check is not the same as nothing wrong.
  it.each<[string, Record<string, string>]>([
    ['an empty folder', {}],
    ['a folder with only a package.json', { 'package.json': '{"name":"x"}' }],
    ['a small monorepo', { 'package.json': '{"name":"x"}', 'pnpm-workspace.yaml': 'packages: [apps/*]\n', 'apps/web/package.json': '{}' }],
    ['a title in AGENTS.md', { 'package.json': '{"name":"x"}', 'AGENTS.md': '# x\n' }],
    ['an empty CLAUDE.md', { 'package.json': '{"name":"x"}', 'CLAUDE.md': '' }],
  ])('is far from half for %s', (_, files) => {
    expect(diagnose(tempProject(files)).score).toBeLessThan(35)
  })

  it('is under 50 for a healthy project without instructions, and higher than for an empty folder', () => {
    const healthy = diagnose(tempProject({ 'package.json': JSON.stringify({ ...PACKAGE, dependencies: {} }), '.gitignore': '.env*\n' })).score
    expect(healthy).toBeLessThan(50)
    expect(healthy).toBeGreaterThan(diagnose(tempProject()).score)
  })

  it('limits how much one rule can subtract', () => {
    const { penalty } = RULES['skills/invalid']
    expect(score(many('skills/invalid', 1))).toBe(100 - penalty)
    expect(score(many('skills/invalid', 500))).toBeGreaterThanOrEqual(100 - 2 * penalty)
  })

  it('caps a project with a leaked credential', () => {
    expect(score(many('secrets/token', 1))).toBe(40)
  })
})

describe('koder doctor', () => {
  it('--score prints only the number', async () => {
    await doctor({ path: tempProject(), format: 'score', codeHealth: false })
    expect(output).toMatch(/^\d+\n$/)
  })

  it('--json prints valid JSON without local paths', async () => {
    const root = tempProject()
    await doctor({ path: root, format: 'json', codeHealth: false })
    expect(JSON.parse(output)).toMatchObject({ label: 'Not ready', summary: { errors: 1 }, diagnostics: expect.any(Array) })
    expect(output).not.toContain(join(root, '..'))
  })

  it('--min-score fails below the minimum', async () => {
    await expect(doctor({ path: tempProject(), format: 'score', codeHealth: false, minScore: 90 })).rejects.toThrow(/below the minimum of 90/)
  })

  it('--badge saves an SVG', async () => {
    const badge = join(tempDir(), 'badge.svg')
    await doctor({ path: tempProject(), format: 'score', codeHealth: false, badge })
    expect(read(badge, '')).toBe(badgeSvg(Number(output)))
  })

  it('--code-health runs only tools that are installed, and only when asked', async () => {
    const commands: string[] = []
    const run = async ({ command, args }: Command): Promise<number> => (commands.push([command, ...args].join(' ')), 1)
    const root = tempProject({ 'package.json': JSON.stringify(PACKAGE) })
    await doctor({ path: root, format: 'text', codeHealth: false, run })
    expect(commands).toEqual([])
    writeFiles(root, { 'node_modules/.bin/react-doctor': '' })
    await doctor({ path: root, format: 'text', codeHealth: true, run })
    expect(commands).toEqual(['npm run lint', `${join('node_modules', '.bin', 'react-doctor')} --no-telemetry`])
  })

  it('does not pass terminal escape codes from the project', () => {
    const root = tempProject({ 'package.json': '{"name":"x\\u001b]0;pwned\\u0007"}' })
    expect(formatReport(diagnose(root))).not.toContain('\u001b]')
  })
})
