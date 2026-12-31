import { adapters, type AgentAdapter } from '../src/agents/index.js'
import { loadHarness } from '../src/harness/content.js'
import type { Output } from '../src/harness/types.js'
import type { Project } from '../src/lib/project.js'
import { resolvePreset } from '../src/commands/ask.js'
import { runScript, type Generated } from './generated.js'

/** Next.js uses every kind of piece: a design file, path rules and both types of MCP server. */
const HARNESS = loadHarness(resolvePreset('nextjs'))
const WORKFLOWS = HARNESS.workflows.map(({ name }) => name)
const LIST = new Intl.ListFormat('en', { type: 'conjunction', style: 'long' })
const OR = new Intl.ListFormat('en', { type: 'disjunction', style: 'long' })
const STATUS = 'Documented'

const project = (exists: Project['exists']): Project => ({
  root: '/project',
  name: 'project',
  hasPackageJson: false,
  dependencies: new Set(),
  scripts: {},
  packageManager: 'npm',
  blocksNpm: false,
  list: () => [],
  exists,
  read: () => null,
})
const EMPTY = project(() => false)

type Pieces = { instructions: string; roles: string; workflows: string; rules: string; mcp: string; skills: string; settings: string }

const code = (text: string): string => `\`${text}\``

/** One path with a placeholder instead of one path per role, workflow or rule. */
function pattern(paths: string[], names: string[], placeholder: string): string {
  const name = names.find((item) => paths[0]?.includes(`/${item}`))
  return name ? code(paths[0]!.replace(`/${name}`, `/<${placeholder}>`)) : ''
}

/** Runs the adapter and sorts what it writes, so the guide cannot say something that koder does not do. */
export function describePieces(adapter: AgentAdapter): Pieces {
  const outputs = adapter.write(HARNESS, EMPTY)
  const left = new Set<Output>(outputs)
  const take = (matches: (path: string) => boolean): string[] => {
    const found = [...left].filter(({ kind, path }) => kind === 'file' && matches(path))
    for (const output of found) left.delete(output)
    return found.map(({ path }) => path)
  }
  const named = (names: string[], path: string): boolean => names.some((name) => path.includes(`/${name}.`) || path.endsWith(`/${name}/SKILL.md`))

  const roles = take((path) => adapter.roles !== undefined && path.startsWith(`${adapter.roles.dir}/`))
  const workflows = take((path) => named(WORKFLOWS, path))
  const rules = take((path) => named(HARNESS.rules.map(({ name }) => name), path))

  const instructions = ['`AGENTS.md`']
  for (const output of outputs) if (output.kind === 'imports') instructions.push(`imported in ${code(output.path)}`)
  // Some imports are needed only when the project already has a file of the agent.
  const existing = adapter.write(HARNESS, project((path) => adapter.detect.includes(path)))
  for (const { kind, path } of existing) {
    if (kind === 'imports' && !outputs.some((output) => output.path === path)) instructions.push(`imported in ${code(path)} when the project has that file`)
  }

  const mcpPath = adapter.mcp?.path(EMPTY)
  const settings: string[] = []
  let mcp = ''
  for (const output of left) {
    if (output.kind === 'imports') continue
    if (output.path === mcpPath) mcp = code(output.path)
    const root = output.kind === 'json' ? output.entriesAt?.split('.')[0] : undefined
    const keys = output.kind === 'json' ? Object.keys(output.value).filter((key) => key !== root && key !== '$schema') : []
    if (keys.length > 0) settings.push(`${keys.map(code).join(', ')} in ${code(output.path)}`)
    else if (output.path !== mcpPath) throw new Error(`${adapter.id}: the guide does not know what ${output.path} is`)
  }
  return {
    instructions: instructions.join(', '),
    roles: pattern(roles, HARNESS.roles.map(({ name }) => name), 'role'),
    workflows: pattern(workflows, WORKFLOWS, 'workflow'),
    rules: pattern(rules, HARNESS.rules.map(({ name }) => name), 'rule'),
    mcp,
    skills: code(`${adapter.skillsDir}/<skill>/SKILL.md`),
    settings: settings.join(', '),
  }
}

const NOTICE = '<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->'
const LABELS: [keyof Pieces, string][] = [
  ['instructions', 'Instructions'],
  ['roles', 'Roles'],
  ['workflows', 'Workflows'],
  ['rules', 'Path rules'],
  ['mcp', 'MCP servers'],
  ['skills', 'Skills of the framework'],
]

function guide(adapter: AgentAdapter): string {
  const pieces = describePieces(adapter)
  const missing = LABELS.filter(([key]) => !pieces[key]).map(([, label]) => (label === 'MCP servers' ? label : label.toLowerCase()))
  const status = `**${STATUS}.** The file paths and formats follow the [official documentation](#official-documentation) of ${adapter.name}. koder does not run the agents, and we have not tested how ${adapter.name} behaves with these files.`
  const personal = adapter.localFiles.length ? `\n\nkoder also adds the personal files of ${adapter.name} to \`.gitignore\`: ${adapter.localFiles.map(code).join(', ')}.` : ''
  const notes = adapter.notes?.length ? `\n## Good to know\n\n${adapter.notes.map((note) => `- ${note}`).join('\n')}\n` : ''
  return `${NOTICE}

# ${adapter.name}

\`\`\`bash
npx koder-cli add --agent ${adapter.id}
\`\`\`

${status}

## What koder writes

| Piece | Where |
|---|---|
${LABELS.map(([key, label]) => `| ${label} | ${pieces[key] || 'koder writes nothing'} |`).join('\n')}${pieces.settings ? `\n| Other settings | ${pieces.settings} |` : ''}

${pieces.roles ? `The roles are ${LIST.format(HARNESS.roles.map(({ name }) => code(name)))}. ` : ''}The workflows are ${WORKFLOWS.map(code).join(' and ')}, and ${code(adapter.startsFeature)} starts the first one. Some frameworks have no path rules or official skills. \`npx skills\` installs the skills.${personal}

## What is not supported

${missing.length ? `koder does not write ${OR.format(missing)} for ${adapter.name}.` : 'Nothing is missing: koder writes every piece of the harness.'}
${notes}
## Official documentation

${adapter.docs.map((url) => `- <${url}>`).join('\n')}
`
}

function index(): string {
  const mark = (value: string): string => (value ? '✓' : '')
  const rows = adapters.map((adapter) => {
    const { roles, workflows, rules, mcp } = describePieces(adapter)
    return `| [${adapter.name}](${adapter.id}.md) | \`${adapter.id}\` | ${mark(roles)} | ${mark(workflows)} | ${mark(rules)} | ${mark(mcp)} | ${STATUS} |`
  })
  return `${NOTICE}

# Agent guides

Each guide says where koder writes every piece, what it leaves out and which official pages we used. Every agent gets \`AGENTS.md\` and the official skills of the framework.

| Agent | Id | Roles | Workflows | Path rules | MCP | Status |
|---|---|:-:|:-:|:-:|:-:|---|
${rows.join('\n')}

"${STATUS}" means that the file paths and formats follow the official documentation of the agent, which its guide links to. koder does not run the agents, and we have not tested how they behave with these files.

Any other id of [\`npx skills\`](https://github.com/vercel-labs/skills) also works. That agent gets \`AGENTS.md\` and the skills, and nothing else.
`
}

export const agentDocs = (): Generated => ({
  command: 'docs:agents',
  folder: 'docs/agents',
  files: { 'docs/agents/README.md': index(), ...Object.fromEntries(adapters.map((adapter) => [`docs/agents/${adapter.id}.md`, guide(adapter)])) },
})

runScript(import.meta.url, agentDocs)
