import { lstatSync, realpathSync } from 'node:fs'
import { join } from 'node:path'
import { findAdapter } from '../agents/index.js'
import { readBlock, withoutBlock, writeBlock } from '../lib/block.js'
import { KoderError } from '../lib/errors.js'
import { isObject, mergeJson, type JsonObject } from '../lib/json.js'
import { safePath } from '../lib/paths.js'
import type { Project } from '../lib/project.js'
import { hash, matchEol, normalize } from '../lib/text.js'
import { mergeTomlTables } from '../lib/toml.js'
import { catalogServers, findEntry } from '../mcp/catalog.js'
import type { Preset } from '../presets/index.js'
import { privateFiles } from '../presets/mobile.js'
import { agentsBlock, designFile, loadHarness, missingTypecheck, overview } from './content.js'
import { hasHarness, type Manifest } from './manifest.js'
import type { Harness, McpServer, Output } from './types.js'

export type Action =
  | 'create'
  /** Replaces content that koder wrote and nobody edited. */
  | 'update'
  /** Adds to a file that belongs to the user. */
  | 'merge'
  | 'unchanged'
  /** The user edited it and the official version did not change: left alone. */
  | 'customized'
  /** Both sides changed, or koder never owned the file. Needs a decision. */
  | 'conflict'

export type Change = {
  path: string
  action: Action
  before: string | null
  after: string
  /** Hash of the official content, for files and blocks that koder tracks. */
  official?: string
}

export type PlanOptions = {
  preset: Preset
  agents: string[]
  manifest: Manifest | null
  /** Adds a section to AGENTS.md where the team describes the project. */
  seedOverview?: boolean
  /** Ids of the catalog that someone asked for now. Every agent gets them. */
  mcp?: string[]
}

function gitignoreLines(agents: string[], preset: Preset): string {
  const local = agents.flatMap((id) => findAdapter(id)?.localFiles ?? [])
  const app = privateFiles(preset.signs)
  return [
    '# Secrets and personal agent settings',
    '.env',
    '.env.*',
    '!.env.example',
    '.koder/backup/',
    ...local,
    ...(app.length ? ['# Keys that sign the app, and settings of one computer', ...app] : []),
  ].join('\n')
}

/** Servers of the catalog, without the ones that this version of koder no longer has. */
const known = (ids: string[]): McpServer[] => catalogServers(...ids.filter((id) => findEntry(id)))

function collectOutputs(project: Project, { preset, agents, manifest, seedOverview, mcp = [] }: PlanOptions): Output[] {
  // The recorded servers go only to an agent that is new here. In the others, a missing one is a decision of the team.
  const isNew = (id: string): boolean => !hasHarness(manifest) || !manifest.agents.includes(id)
  const harnessOf = (id: string): Harness => loadHarness(preset, known([...new Set([...mcp, ...(isNew(id) ? (manifest?.mcp ?? []) : [])])]))
  const typecheck = missingTypecheck(project, preset)
  // The new script must already appear in AGENTS.md, or a second run would change it.
  const documented: Project = typecheck ? { ...project, scripts: { ...project.scripts, typecheck } } : project

  const outputs: Output[] = [
    ...(typecheck ? [{ kind: 'json' as const, path: 'package.json', value: { scripts: { typecheck } } }] : []),
    {
      kind: 'block',
      path: 'AGENTS.md',
      style: 'markdown',
      content: agentsBlock(documented, preset, {
        // Without an adapter, an agent gets only AGENTS.md and the skills.
        workflows: agents.some((id) => findAdapter(id)),
        mcp: agents.some((id) => findAdapter(id)?.mcp),
      }),
      ...(seedOverview || !project.read('AGENTS.md')?.trim() ? { intro: overview() } : {}),
    },
    ...(preset.frontend ? [{ kind: 'seed' as const, path: 'DESIGN.md', content: designFile() }] : []),
    { kind: 'block', path: '.gitignore', style: 'hash', content: gitignoreLines(agents, preset) },
    ...agents.flatMap((id) => findAdapter(id)?.write(harnessOf(id), project) ?? []),
  ]
  // Several agents share `.agents/skills`, so the same output can appear more than once.
  return outputs.filter((output, index) => outputs.findIndex((other) => other.path === output.path) === index)
}

/** Three-way decision between the current text, the official text and the last accepted one. */
function decide(current: string, official: string, accepted: string | undefined): Action {
  if (normalize(current).trim() === normalize(official).trim()) return 'unchanged'
  const currentHash = hash(current)
  if (accepted === currentHash) return 'update'
  if (accepted === hash(official)) return 'customized'
  return 'conflict'
}

function pointsToSameFile(project: Project, path: string, other: string): boolean {
  if (!project.exists(path) || !project.exists(other)) return false
  return realpathSync(join(project.root, path)) === realpathSync(join(project.root, other))
}

function planOutput(project: Project, output: Output, manifest: Manifest | null): Change | null {
  const { path } = output
  const target = safePath(project.root, path)
  const stat = lstatSync(target, { throwIfNoEntry: false })
  if (stat && !stat.isFile() && !stat.isSymbolicLink()) throw new KoderError(`${path} exists but is not a file.`)
  const before = project.read(path)
  if (stat && before === null) throw new KoderError(`${path} exists but is not a file.`)
  const text = before ?? ''
  const blank = text.trim() === ''
  const accepted = manifest?.files[path]
  const merged = (after: string): Change => ({
    path,
    action: before === null ? 'create' : after === before ? 'unchanged' : 'merge',
    before,
    after,
  })

  switch (output.kind) {
    case 'file': {
      const content = `${normalize(output.content).trim()}\n`
      const official = hash(content.trim())
      // An empty file that koder never recorded is what an interrupted write leaves, not work of the user.
      if (before === null || (blank && accepted === undefined)) return { path, action: 'create', before, after: content, official }
      const action = decide(text.trim(), content.trim(), accepted)
      return { path, action, before, after: action === 'unchanged' ? before : matchEol(content, before), official }
    }
    case 'seed':
      return blank && (before === null || manifest === null) ? { path, action: 'create', before, after: output.content } : { path, action: 'unchanged', before, after: text }
    case 'block': {
      const official = hash(output.content.trim())
      const current = readBlock(text, output.style, path)
      if (current === null) {
        const title = blank && output.intro ? `# ${project.name}\n` : text
        const base = output.intro ? `${title.replace(/\s*$/, '')}\n\n${output.intro}\n` : title
        const after = writeBlock(matchEol(base, text), output.content, output.style, path)
        return { path, action: before === null ? 'create' : 'merge', before, after, official }
      }
      const action = decide(current, output.content, accepted)
      const after = action === 'unchanged' ? text : writeBlock(text, output.content, output.style, path)
      return { path, action, before, after, official }
    }
    case 'imports': {
      // A common setup is CLAUDE.md as a symlink to AGENTS.md. Importing would make it load itself.
      if (pointsToSameFile(project, path, 'AGENTS.md')) return null
      const own = withoutBlock(text, 'markdown', path).split('\n').map((line) => line.trim())
      const missing = output.files.filter((file) => !own.includes(`@${file}`) && !own.includes(`@./${file}`))
      if (missing.length === 0) return before === null ? null : { path, action: 'unchanged', before, after: before }
      const content = missing.map((file) => `@${file}`).join('\n')
      return merged(readBlock(text, 'markdown', path) === content ? text : writeBlock(text, content, 'markdown', path))
    }
    case 'json':
      return merged(mergeJson(text, output.value, path, output.entriesAt))
    case 'toml':
      return merged(mergeTomlTables(text, output.section, output.tables, path, output.list))
  }
}

/** Compares the harness with the project. Reads only: nothing is written here. */
export function buildPlan(project: Project, options: PlanOptions): Change[] {
  return collectOutputs(project, options).flatMap((output) => planOutput(project, output, options.manifest) ?? [])
}

/** Keeps only the servers of a configuration, because an adapter can add other settings to the same file. */
function onlyAt(value: JsonObject, path: string[]): JsonObject {
  const [key, ...rest] = path
  if (key === undefined) return value
  const inner = value[key]
  return isObject(inner) ? { [key]: onlyAt(inner, rest) } : {}
}

/** What `koder mcp add` changes: the MCP file of each agent, and nothing else of the harness. */
export function planServers(project: Project, agents: string[], ids: string[]): Change[] {
  const harness: Harness = { roles: [], workflows: [], rules: [], instructions: [], mcp: known(ids) }
  const outputs = agents.flatMap((id): Output[] => {
    const adapter = findAdapter(id)
    const file = adapter?.mcp?.path(project)
    return (adapter?.write(harness, project) ?? []).flatMap((output) => {
      if (output.path !== file) return []
      return output.kind === 'json' ? { ...output, value: onlyAt(output.value, output.entriesAt?.split('.') ?? []) } : output
    })
  })
  // Two agents can read the same file.
  return outputs.filter((output, index) => outputs.findIndex((other) => other.path === output.path) === index).flatMap((output) => planOutput(project, output, null) ?? [])
}
