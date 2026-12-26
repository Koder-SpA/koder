import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseFrontmatter } from '../lib/frontmatter.js'
import { packageRoot } from '../lib/package-info.js'
import { checkScript, runScript, type Project } from '../lib/project.js'
import type { Preset } from '../presets/index.js'
import type { Access, Harness, McpServer, Role, Rule, Workflow } from './types.js'

const ROLES = ['leader', 'spec-author', 'implementer', 'reviewer']
const WORKFLOWS = ['feature', 'hotfix']
const SHARED_MCP: McpServer[] = [{ name: 'context7', url: 'https://mcp.context7.com/mcp' }]

function readContent(path: string): string {
  return readFileSync(join(packageRoot(), 'harness', path), 'utf8')
}

function readPiece(path: string): { data: Record<string, unknown>; body: string } {
  const { data, body, error, loose } = parseFrontmatter(readContent(path))
  if (!data || loose) throw new Error(`Invalid harness file ${path}: ${error ?? loose ?? 'no frontmatter'}`)
  return { data, body: body.trim() }
}

function readRole(name: string): Role {
  const { data, body } = readPiece(`agents/${name}.md`)
  return { name, description: String(data.description), access: data.access as Access, body }
}

function readWorkflow(name: string): Workflow {
  const { data, body } = readPiece(`commands/${name}.md`)
  return { name, description: String(data.description), argumentHint: String(data['argument-hint']), body }
}

function readRule(name: string): Rule {
  const { data, body } = readPiece(`rules/${name}.md`)
  return { name, description: String(data.description), paths: data.paths as string[], body }
}

export function loadHarness(preset: Preset): Harness {
  return {
    roles: ROLES.map(readRole),
    workflows: WORKFLOWS.map(readWorkflow),
    rules: preset.rules.map(readRule),
    mcp: [...SHARED_MCP, ...preset.mcp],
    instructions: ['AGENTS.md', ...(preset.frontend ? ['DESIGN.md'] : [])],
  }
}

/** Script to add to package.json, or null when there is nothing to add. */
export function missingTypecheck(project: Project, preset: Preset): string | null {
  const isTypeScript = project.dependencies.has('typescript')
  return isTypeScript && !checkScript(project.scripts, 'typecheck') ? preset.typecheck : null
}

function commandsSection(project: Project): string {
  if (!project.hasPackageJson) {
    return '### Commands\n\nThis project has no `package.json` yet. Look for the install, run and check commands outside this block or in `README.md`.'
  }
  const { scripts, packageManager: manager } = project
  const checks = (['lint', 'typecheck', 'test'] as const).flatMap((kind) => checkScript(scripts, kind) ?? [])
  if (scripts['test:e2e']) checks.push('test:e2e')
  if (scripts.build) checks.push('build')
  const dev = ['dev', 'start:dev', 'start'].find((name) => scripts[name])

  const rows = [`| Install | \`${manager} install\` |`]
  if (dev) rows.push(`| Develop | \`${runScript(manager, dev)}\` |`)
  const labels: Record<string, string> = { lint: 'Lint', test: 'Test', 'test:e2e': 'End-to-end test', build: 'Build' }
  for (const name of checks) rows.push(`| ${labels[name] ?? 'Typecheck'} | \`${runScript(manager, name)}\` |`)

  const closing = checks.length
    ? `Before you call a change done, run ${checks.map((name) => `\`${runScript(manager, name)}\``).join(', ')}.`
    : 'There are no checks yet. Say so when you finish a change, instead of implying that it was verified.'
  const missing = checkScript(scripts, 'test') ? '' : ' There is no `test` script yet, so describe how you verified the behavior.'
  return `### Commands\n\n| Task | Command |\n|---|---|\n${rows.join('\n')}\n\n${closing}${checks.length ? missing : ''} Use ${manager} only, and do not add another lockfile.`
}

export function agentsBlock(project: Project, preset: Preset): string {
  const [conventions = '', documentation = ''] = readContent(`presets/${preset.id}.md`).split('\n---\n')
  return readContent('AGENTS.block.md')
    .replace('{{commands}}', () => commandsSection(project))
    .replace('{{conventions}}', () => conventions.trim())
    .replace('{{documentation}}', () => documentation.trim())
    .trim()
}

export const TODO_MARKER = '<!-- koder:todo -->'

export function overview(): string {
  return `## About this project\n\n${TODO_MARKER}\nReplace this paragraph: what the project does, who uses it, how the code is organized and which services it depends on. Then remove the marker above.`
}

export function designFile(): string {
  return readContent('DESIGN.md')
}
