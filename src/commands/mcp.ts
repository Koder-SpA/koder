import { confirm, groupMultiselect, intro } from '@clack/prompts'
import { detectAgents, findAdapter } from '../agents/index.js'
import { parseConfig, serverEntries } from '../agents/mcp-file.js'
import { applyAdditions, saveManifest } from '../harness/apply.js'
import { explainIgnored, ignoredHarness } from '../harness/ignored.js'
import { manifestPreset, readManifest } from '../harness/manifest.js'
import { planServers } from '../harness/plan.js'
import { KoderError } from '../lib/errors.js'
import { isObject } from '../lib/json.js'
import { koderCommand } from '../lib/package-info.js'
import { readProject, type Project } from '../lib/project.js'
import { printable } from '../lib/text.js'
import { paint, print } from '../lib/ui.js'
import { finishWriting } from '../lib/write.js'
import { addressOf, CATALOG, CATEGORIES, findEntry, transportOf, type CatalogEntry, type Category } from '../mcp/catalog.js'
import { findPreset, type Preset } from '../presets/index.js'
import { answer, askAgents, interactive, parseAgents } from './ask.js'

export type McpOptions = { path: string; names?: string[]; agents?: string[]; yes: boolean; dryRun: boolean }
export type ListOptions = { path: string; words: string[]; account?: boolean }

/** Checks the names of `--mcp` before anything runs. */
export function parseServers(names: string[]): string[] {
  const ids = [...new Set(names.flatMap((name) => name.split(',')).map((name) => name.trim().toLowerCase()).filter(Boolean))]
  if (ids.length === 0) throw new KoderError(`Give the name of an MCP server. See all of them with "${koderCommand('mcp list')}".`, 2)
  const unknown = ids.find((id) => !findEntry(id))
  if (unknown === undefined) return ids
  const similar = CATALOG.filter(({ id }) => id.includes(unknown) || unknown.includes(id) || (unknown.length > 3 && id.startsWith(unknown.slice(0, 4)))).map(({ id }) => id)
  throw new KoderError(`koder has no MCP server called "${printable(unknown)}".${similar.length > 0 ? ` Did you mean ${similar.join(' or ')}?` : ''} See all of them with "${koderCommand('mcp list')}".`, 2)
}

/** The servers that each MCP file of these agents already has, by path. A broken file counts as empty: the plan explains it. */
function presentServers(project: Project, agents: string[]): Map<string, string[]> {
  const found = new Map<string, string[]>()
  for (const id of agents) {
    const mcp = findAdapter(id)?.mcp
    if (!mcp) continue
    const path = mcp.path(project)
    const { value } = parseConfig(path, project.read(path) ?? (path.endsWith('.toml') ? '' : '{}'))
    const servers = isObject(value) ? serverEntries(value, mcp.servers) : undefined
    found.set(path, isObject(servers) ? Object.keys(servers) : [])
  }
  return found
}

const names = (frameworks: string[]): string => frameworks.map((id) => findPreset(id)!.name).join(' and ')
const traits = (entry: CatalogEntry): string => [entry.account ? 'needs account' : 'no account', transportOf(entry), `by ${entry.publisher}`, ...(entry.status === 'experimental' ? ['experimental'] : [])].join(' · ')

/** Shows what each server is, where it goes and what the user has to do, before anything is written. */
export function printServers(project: Project, preset: Preset, agents: string[], ids: string[]): void {
  const present = [...presentServers(project, agents)]
  const entries = ids.map((id) => findEntry(id)!)
  print(`\n${paint('bold', 'MCP servers')}`)
  for (const entry of entries) {
    const missing = present.filter(([, servers]) => !servers.includes(entry.id)).map(([path]) => path)
    const kept = present.filter(([, servers]) => servers.includes(entry.id)).map(([path]) => path)
    print(`  ${missing.length > 0 ? paint('green', '+') : paint('dim', '=')} ${entry.id.padEnd(16)} ${addressOf(entry)}`)
    print(paint('dim', `    ${traits(entry)}`))
    if (missing.length > 0) print(paint('dim', `    goes in ${missing.join(', ')}`))
    if (kept.length > 0) print(paint('dim', `    already in ${kept.join(', ')}, and koder does not change it`))
    if (entry.note) print(paint('yellow', `    ${entry.note}`))
    if (entry.status === 'experimental') print(paint('yellow', '    Its authors call it experimental or a preview, so it can change or stop working.'))
    if (entry.frameworks.length > 0 && !entry.frameworks.includes(preset.id)) print(paint('yellow', `    It is about ${names(entry.frameworks)}, and this project uses ${preset.name}.`))
  }
  if (entries.some(({ account }) => account)) {
    print(paint('dim', '\nThe ones that need an account ask you to sign in from your agent. koder never asks for keys or tokens. Do not write them in these files, which go to Git.'))
  }
  for (const id of agents.filter((agent) => !findAdapter(agent)?.mcp)) {
    print(paint('yellow', `\n${findAdapter(id)?.name ?? id} has no MCP file in the project that koder knows, so add these servers in its own settings.`))
  }
}

/** Every word is a framework, a category, a publisher or a part of a name. One match is enough. */
export function filterCatalog(words: string[], account?: boolean): CatalogEntry[] {
  const matches = (entry: CatalogEntry, word: string): boolean => {
    const text = word.toLowerCase()
    const preset = findPreset(text)?.id
    return (preset !== undefined && entry.frameworks.includes(preset)) || [entry.id, entry.publisher, entry.category, CATEGORIES[entry.category]].some((value) => value.toLowerCase().includes(text))
  }
  return CATALOG.filter((entry) => (account === undefined || entry.account === account) && (words.length === 0 || words.some((word) => matches(entry, word))))
}

const byCategory = (entries: CatalogEntry[]): [string, CatalogEntry[]][] =>
  (Object.keys(CATEGORIES) as Category[]).flatMap((category): [string, CatalogEntry[]][] => {
    const own = entries.filter((entry) => entry.category === category)
    return own.length > 0 ? [[CATEGORIES[category], own]] : []
  })

/** `koder mcp list`. Reads only. */
export function listServers({ path, words, account }: ListOptions): void {
  const project = readProject(path)
  const present = new Set([...presentServers(project, detectAgents(project)).values()].flat())
  const entries = filterCatalog(words, account)
  if (entries.length === 0) throw new KoderError(`No MCP server of the catalog matches ${words.map((word) => `"${printable(word)}"`).join(' or ') || 'that'}. Use "${koderCommand('mcp list')}" to see all of them.`, 2)
  for (const [title, group] of byCategory(entries)) {
    print(`\n${paint('bold', title)}`)
    for (const entry of group) {
      print(`  ${present.has(entry.id) ? paint('green', '✓') : ' '} ${entry.id.padEnd(27)} ${entry.purpose}`)
      print(paint('dim', `    ${''.padEnd(27)} ${traits(entry)}`))
      print(paint('dim', `    ${''.padEnd(27)} ${addressOf(entry)}`))
      if (entry.note) print(paint('dim', `    ${''.padEnd(27)} ${entry.note}`))
    }
  }
  print(`\n${entries.length} official MCP servers.${present.size > 0 ? ' ✓ is already in this project.' : ''} To add some: ${koderCommand('mcp add <name...>')}`)
}

/** A list with the ones about this framework first, and without the ones that every agent already has. */
async function pickServers(project: Project, preset: Preset, agents: string[]): Promise<string[]> {
  const files = [...presentServers(project, agents).values()]
  const available = CATALOG.filter(({ id }) => files.length === 0 || files.some((servers) => !servers.includes(id)))
  const own = available.filter(({ frameworks }) => frameworks.includes(preset.id))
  // The ones about another framework are only in `koder mcp list`.
  const rest = available.filter(({ frameworks }) => frameworks.length === 0)
  const option = (entry: CatalogEntry): { value: string; label: string; hint: string } => ({
    value: entry.id,
    // What matters before choosing is always visible. The hint shows only under the cursor.
    label: [entry.id, ...(entry.account ? ['needs account'] : []), ...(entry.status === 'experimental' ? ['experimental'] : [])].join(' · '),
    hint: `${entry.purpose}, by ${entry.publisher}`,
  })
  const groups: [string, CatalogEntry[]][] = [...(own.length > 0 ? [[`For ${preset.name}`, own] satisfies [string, CatalogEntry[]]] : []), ...byCategory(rest)]
  return answer(
    await groupMultiselect({
      message: 'Which MCP servers do you want to add?',
      options: Object.fromEntries(groups.map(([title, entries]) => [title, entries.map(option)])),
      required: false,
      // A title that adds a whole category would be a mistake here: most of them need an account.
      selectableGroups: false,
    }),
  )
}

/** `koder mcp add`, and `koder mcp` with its list. Only the MCP files of the agents change. */
export async function addServers(options: McpOptions): Promise<void> {
  const requested = options.names ? parseServers(options.names) : undefined
  const project = readProject(options.path)
  if (!project.exists('.')) throw new KoderError(`${options.path} does not exist.`, 2)
  const ask = interactive(options.yes)
  if (!requested && !ask) throw new KoderError(`Choosing MCP servers needs a terminal. Use "${koderCommand('mcp add <name...>')}" with the names of "${koderCommand('mcp list')}".`, 2)
  if (!ask && !options.yes && !options.dryRun) throw new KoderError('There is no terminal to ask questions in. Use --yes to accept the plan, or --dry-run to see it.', 2)
  const manifest = readManifest(project)
  const preset = manifestPreset(project, manifest)
  if (ask) intro('koder mcp')

  const found = options.agents ? parseAgents(options.agents) : parseAgents([...(manifest?.agents ?? []), ...detectAgents(project)])
  const agents = found.length > 0 ? found : ask ? await askAgents(['claude-code']) : []
  if (agents.length === 0) throw new KoderError(`koder found no agent in this project. Say which one with --agent, for example "--agent claude-code", or run "${koderCommand('add')}" first.`, 2)
  if (!agents.some((id) => findAdapter(id)?.mcp)) throw new KoderError(`${agents.join(', ')} has no MCP file in the project that koder knows. Add the server in its own settings.`, 2)

  const ids = requested ?? (await pickServers(project, preset, agents))
  if (ids.length === 0) return print('Nothing was changed.')
  const plan = planServers(project, agents, ids)
  printServers(project, preset, agents, ids)
  for (const item of ignoredHarness(project, plan)) {
    const { message, fix } = explainIgnored(item)
    print(paint('yellow', `\nWarning: ${printable(`${message} ${fix}`)} koder does not change it.`))
  }
  print()
  if (options.dryRun) return print('Dry run: nothing was changed.')
  const pending = plan.some(({ action }) => action !== 'unchanged')
  if (ask && pending && !answer(await confirm({ message: 'Add them?' }))) return print('Nothing was changed.')
  const written = await finishWriting(() => {
    const paths = applyAdditions(project, plan)
    if (manifest) saveManifest(project, { ...manifest, mcp: [...new Set([...(manifest.mcp ?? []), ...ids])].sort() })
    return paths
  })
  print(written.length > 0 ? paint('green', `Done. Changed ${written.join(', ')}.`) : 'Everything is up to date.')
}
