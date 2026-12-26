import { confirm, intro, isCancel, multiselect, select, text } from '@clack/prompts'
import { adapters, detectAgents, findAdapter } from '../agents/index.js'
import { applyPlan, saveManifest, type Resolution } from '../harness/apply.js'
import { explainIgnored, ignoredHarness } from '../harness/ignored.js'
import { readManifest } from '../harness/manifest.js'
import { buildPlan, type Action, type Change } from '../harness/plan.js'
import { skillsCommand } from '../harness/skills.js'
import { KoderError } from '../lib/errors.js'
import { formatCommand, runCommand, type RunCommand } from '../lib/exec.js'
import { readProject, type PackageManager } from '../lib/project.js'
import { paint, print } from '../lib/ui.js'
import { detectPreset, findPreset, presets, type Preset } from '../presets/index.js'

export type AddOptions = {
  path: string
  agents?: string[]
  framework?: string
  yes: boolean
  dryRun: boolean
  /** Decision for every conflict when nobody can be asked. */
  onConflict?: Resolution
  skills: boolean
  seedOverview?: boolean
  /** Chosen in `koder new`, for generators that leave no lockfile. */
  packageManager?: PackageManager
  run?: RunCommand
}

const LABELS: Record<Action, { sign: string; style: Parameters<typeof paint>[0]; text: string }> = {
  create: { sign: '+', style: 'green', text: 'create' },
  update: { sign: '~', style: 'cyan', text: 'update' },
  merge: { sign: '~', style: 'cyan', text: 'add to' },
  conflict: { sign: '!', style: 'yellow', text: 'conflict' },
  customized: { sign: '=', style: 'dim', text: 'yours, kept' },
  unchanged: { sign: '=', style: 'dim', text: 'unchanged' },
}

export function interactive(yes: boolean): boolean {
  return !yes && process.stdin.isTTY === true && process.stdout.isTTY === true
}

export function answer<T>(value: T): Exclude<T, symbol> {
  if (isCancel(value)) throw new KoderError('Cancelled. Nothing was changed.', 130)
  return value as Exclude<T, symbol>
}

/** Agent ids end up in a command line, so their shape is checked before anything runs. */
export function parseAgents(ids: string[]): string[] {
  const agents = [...new Set(ids.map((id) => id.trim()).filter(Boolean))]
  const invalid = agents.find((id) => !/^[a-z0-9][a-z0-9-]*$/.test(id))
  if (invalid) throw new KoderError(`"${invalid}" is not a valid agent id. Use ids such as claude-code or codex.`, 2)
  return agents
}

export async function askAgents(initial: string[]): Promise<string[]> {
  const other = '__other__'
  const chosen = answer(
    await multiselect({
      message: 'Which coding agents does your team use?',
      options: [
        ...adapters.map((adapter) => ({ value: adapter.id, label: adapter.name })),
        { value: other, label: 'Another agent', hint: 'any id supported by "npx skills"' },
      ],
      initialValues: initial.filter((id) => findAdapter(id)),
    }),
  )
  const extra = initial.filter((id) => !findAdapter(id))
  if (!chosen.includes(other)) return [...chosen, ...extra]
  const ids = answer(await text({ message: 'Agent ids, separated by commas', placeholder: 'windsurf, goose', initialValue: extra.join(', ') }))
  return parseAgents([...chosen.filter((id) => id !== other), ...ids.split(',')])
}

export function resolvePreset(id: string): Preset {
  const preset = findPreset(id)
  if (!preset) throw new KoderError(`Unknown framework "${id}". Supported: ${presets.map((item) => item.id).join(', ')}.`, 2)
  return preset
}

function printPlan(plan: Change[]): void {
  const shown = plan.filter((change) => change.action !== 'unchanged')
  for (const change of shown) {
    const label = LABELS[change.action]
    print(`  ${paint(label.style, `${label.sign} ${label.text.padEnd(11)}`)} ${change.path}`)
  }
  const unchanged = plan.length - shown.length
  if (unchanged) print(paint('dim', `  = ${unchanged} file${unchanged === 1 ? '' : 's'} already up to date`))
}

async function resolveConflicts(conflicts: Change[], options: AddOptions, ask: boolean): Promise<Map<string, Resolution>> {
  const resolutions = new Map<string, Resolution>()
  if (conflicts.length === 0) return resolutions
  if (!options.onConflict && !ask) {
    throw new KoderError(
      `These files already exist with other content:\n${conflicts.map((change) => `  ${change.path}`).join('\n')}\n` +
        'Nothing was changed. Use --keep to leave them as they are, or --force to replace them after a backup in .koder/backup.',
    )
  }
  for (const { path } of conflicts) {
    const choice =
      options.onConflict ??
      answer(
        await select({
          message: `${path} already exists with other content.`,
          options: [
            { value: 'keep' as const, label: 'Keep mine' },
            { value: 'overwrite' as const, label: 'Replace it', hint: 'saves a backup in .koder/backup' },
          ],
        }),
      )
    resolutions.set(path, choice)
  }
  return resolutions
}

export async function add(options: AddOptions): Promise<void> {
  const run = options.run ?? runCommand
  const found = readProject(options.path)
  const project = options.packageManager ? { ...found, packageManager: options.packageManager } : found
  if (!project.exists('.')) throw new KoderError(`${options.path} does not exist.`, 2)
  const ask = interactive(options.yes)
  if (!ask && !options.yes && !options.dryRun) {
    throw new KoderError('There is no terminal to ask questions in. Use --yes to accept the plan, or --dry-run to see it.', 2)
  }

  const manifest = readManifest(project)
  const recorded = manifest ? findPreset(manifest.preset) : undefined
  const preset = options.framework ? resolvePreset(options.framework) : recorded && recorded.id !== 'generic' ? recorded : detectPreset(project)

  if (ask) intro('koder add')
  const known = parseAgents([...(manifest?.agents ?? []), ...detectAgents(project)])
  let agents = options.agents ? parseAgents([...(manifest?.agents ?? []), ...options.agents]) : known
  if (!options.agents && ask) agents = await askAgents(known)
  if (agents.length === 0) agents = ['claude-code']

  print(`\n${paint('bold', 'Framework')}  ${preset.name}`)
  print(`${paint('bold', 'Agents')}     ${agents.join(', ')}\n`)

  const packageManager = options.packageManager ?? manifest?.packageManager
  const plan = buildPlan(project, { preset, agents, manifest, ...(options.seedOverview ? { seedOverview: true } : {}) })
  const skills = options.skills ? skillsCommand(project, preset, agents, manifest) : null
  printPlan(plan)
  for (const item of ignoredHarness(project, plan)) {
    const { message, fix } = explainIgnored(item)
    print(paint('yellow', `\nWarning: ${message} ${fix} koder does not change it.`))
  }
  if (skills) print(`\n${paint('bold', 'Then runs')}  ${formatCommand(skills)}`)
  print()

  if (options.dryRun) return print('Dry run: nothing was changed.')

  const pending = plan.some((change) => !['unchanged', 'customized'].includes(change.action)) || skills !== null
  if (ask && pending && !answer(await confirm({ message: 'Apply this plan?' }))) return print('Nothing was changed.')

  const resolutions = await resolveConflicts(plan.filter((change) => change.action === 'conflict'), options, ask)
  const result = applyPlan(project, plan, manifest, { preset: preset.id, agents, ...(packageManager ? { packageManager } : {}) }, resolutions)
  for (const backup of result.backups) print(paint('dim', `  Backup saved in ${backup}`))

  if (skills) {
    print(paint('dim', `$ ${formatCommand(skills)}`))
    const code = await run(skills)
    if (code !== 0) {
      throw new KoderError(`The harness is in place, but installing the skills failed (exit code ${code}). Run "koder add" again to retry only that step.`)
    }
    const names = [...new Set([...result.manifest.skills.names, ...(preset.skills?.names ?? [])])].sort()
    saveManifest(project, { ...result.manifest, skills: { names, agents } })
  }

  print(pending ? paint('green', `Done. ${result.written.length} files written.`) : 'Everything is up to date.')
  const notes = agents.flatMap((id) => {
    const adapter = findAdapter(id)
    return adapter ? (adapter.notes ?? []) : [`${id} gets AGENTS.md and skills. koder has no adapter for its subagents, commands or MCP yet.`]
  })
  if (pending) for (const note of notes) print(paint('dim', `Note: ${note}`))
}
