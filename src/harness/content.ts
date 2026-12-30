import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ecosystemOf, projectTasks, type Task, type TaskKind } from '../ecosystems/index.js'
import { formatArgs } from '../lib/exec.js'
import { parseFrontmatter } from '../lib/frontmatter.js'
import { packageRoot } from '../lib/package-info.js'
import { checkScript, type Project } from '../lib/project.js'
import { catalogServers } from '../mcp/catalog.js'
import type { Preset } from '../presets/index.js'
import type { Access, Harness, McpServer, Role, Rule, Workflow } from './types.js'

const ROLES = ['leader', 'spec-author', 'implementer', 'reviewer']
const WORKFLOWS = ['feature', 'hotfix']
const SHARED_MCP: McpServer[] = catalogServers('context7')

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

/** `extra` are the servers that the team added from the catalog. */
export function loadHarness(preset: Preset, extra: McpServer[] = []): Harness {
  const own = [...SHARED_MCP, ...preset.mcp]
  return {
    roles: ROLES.map(readRole),
    workflows: WORKFLOWS.map(readWorkflow),
    rules: preset.rules.map(readRule),
    mcp: [...own, ...extra.filter(({ name }) => !own.some((server) => server.name === name))],
    instructions: ['AGENTS.md', ...(preset.frontend ? ['DESIGN.md'] : [])],
  }
}

/** Script to add to package.json, or null when there is nothing to add. */
export function missingTypecheck(project: Project, preset: Preset): string | null {
  // A Laravel or Rails app can use TypeScript for its assets, but its checks are not npm scripts.
  if (ecosystemOf(project, preset)?.id !== 'node' || !project.dependencies.has('typescript')) return null
  if (preset.typecheckNeeds && !preset.typecheckNeeds.met(project)) return null
  return checkScript(project.scripts, 'typecheck') ? null : (preset.typecheck ?? 'tsc --noEmit')
}

const LABELS: Record<TaskKind, string> = {
  install: 'Install',
  dev: 'Develop',
  lint: 'Lint',
  typecheck: 'Typecheck',
  test: 'Test',
  e2e: 'End-to-end test',
  build: 'Build',
}

function commandsSection(project: Project, preset: Preset): string {
  const ecosystem = ecosystemOf(project, preset)
  if (!ecosystem) {
    return '### Commands\n\nkoder found no file that declares the commands of this project. Look for the install, run and check commands outside this block or in `README.md`.'
  }
  const tasks = projectTasks(project, preset)
  const code = (task: Task): string => `\`${formatArgs(task.command)}\``
  const rows = tasks.map((task) => `| ${LABELS[task.kind]} | ${code(task)} |`)
  const checks = tasks.filter(({ kind }) => kind !== 'install' && kind !== 'dev')

  const closing = checks.length
    ? `Before you call a change done, run ${checks.map(code).join(', ')}.`
    : 'There are no checks yet. Say so when you finish a change, instead of implying that it was verified.'
  const missing = tasks.some(({ kind }) => kind === 'test') ? '' : ` There is no ${ecosystem.testName} yet, so describe how you verified the behavior.`
  const list = rows.length ? `| Task | Command |\n|---|---|\n${rows.join('\n')}\n\n` : ''
  return `### Commands\n\n${list}${closing}${checks.length ? missing : ''} ${ecosystem.note(project)}`
}

/** The sentences about a server that koder adds, such as "The `context7` MCP server can fetch it." */
const SERVER_SENTENCE = / The `[^`]+` MCP server .*?\.(?=\s|$)/g
const WORKFLOWS_LINE = /^- Two workflows are installed: .*\n/m
const WORKFLOWS_REFERENCE = 'Small, clear changes do not need a workflow. They still need the checks above.'

/** `has` says which pieces the chosen agents get. AGENTS.md must not send an agent to something that is not there. */
export function agentsBlock(project: Project, preset: Preset, has: { workflows: boolean; mcp: boolean }): string {
  const [conventions = '', official = ''] = readContent(`presets/${preset.id}.md`).split('\n---\n')
  const documentation = has.mcp ? official : official.replace(SERVER_SENTENCE, '')
  const block = readContent('AGENTS.block.md')
  const template = has.workflows ? block : block.replace(WORKFLOWS_LINE, '').replace(WORKFLOWS_REFERENCE, 'Small changes need the checks above too.')
  return template
    .replace('{{commands}}', () => commandsSection(project, preset))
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
