import { confirm, intro, select } from '@clack/prompts'
import { statSync } from 'node:fs'
import { detectAgents, findAdapter } from '../agents/index.js'
import { applyPlan, type Resolution } from '../harness/apply.js'
import { explainIgnored, ignoredHarness } from '../harness/ignored.js'
import { manifestPreset, readManifest } from '../harness/manifest.js'
import { buildPlan, type Action, type Change } from '../harness/plan.js'
import { activeSources, chosenSkills, planSkills, type SkillKind } from '../harness/skills.js'
import { KoderError } from '../lib/errors.js'
import { runCommand, type CaptureCommand, type RunCommand } from '../lib/exec.js'
import { koderCommand } from '../lib/package-info.js'
import { readProject, type PackageManager } from '../lib/project.js'
import { printable } from '../lib/text.js'
import { paint, print } from '../lib/ui.js'
import { finishWriting } from '../lib/write.js'
import { answer, askAgents, interactive, parseAgents, resolvePreset } from './ask.js'
import { parseServers, printServers } from './mcp.js'
import { installSkills, PICK_NEEDS_TERMINAL, pickSkills, printSkillsPlan, printUnselected, skillsOfKinds } from './skills.js'

export type AddOptions = {
  path: string
  agents?: string[]
  framework?: string
  yes: boolean
  dryRun: boolean
  /** Decision for every conflict when nobody can be asked. */
  onConflict?: Resolution
  skills: boolean
  /** Asks which official skills to install, instead of using the list of koder. */
  pickSkills?: boolean
  /** Takes the skills of these kinds, instead of the list of koder. */
  kinds?: SkillKind[]
  /** Already answered in `koder new`. */
  chosenSkills?: string[]
  /** Names of MCP servers of the catalog. */
  mcp?: string[]
  seedOverview?: boolean
  /** Chosen in `koder new`, for generators that leave no lockfile. */
  packageManager?: PackageManager
  run?: RunCommand
  capture?: CaptureCommand
}

const LABELS: Record<Action, { sign: string; style: Parameters<typeof paint>[0]; text: string }> = {
  create: { sign: '+', style: 'green', text: 'create' },
  update: { sign: '~', style: 'cyan', text: 'update' },
  merge: { sign: '~', style: 'cyan', text: 'add to' },
  conflict: { sign: '!', style: 'yellow', text: 'conflict' },
  customized: { sign: '=', style: 'dim', text: 'yours, kept' },
  unchanged: { sign: '=', style: 'dim', text: 'unchanged' },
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
  const mcp = options.mcp ? parseServers(options.mcp) : []
  const found = readProject(options.path)
  const project = options.packageManager ? { ...found, packageManager: options.packageManager } : found
  if (!project.exists('.')) throw new KoderError(`${options.path} does not exist.`, 2)
  if (!statSync(project.root).isDirectory()) throw new KoderError(`${options.path} is not a folder.`, 2)
  const ask = interactive(options.yes)
  if (!ask && !options.yes && !options.dryRun) {
    throw new KoderError('There is no terminal to ask questions in. Use --yes to accept the plan, or --dry-run to see it.', 2)
  }
  if (options.pickSkills && !ask) throw new KoderError(PICK_NEEDS_TERMINAL, 2)

  const manifest = readManifest(project)
  const preset = options.framework ? resolvePreset(options.framework) : manifestPreset(project, manifest)

  if (ask) intro('koder add')
  const known = parseAgents([...(manifest?.agents ?? []), ...detectAgents(project)])
  let agents = options.agents ? parseAgents([...(manifest?.agents ?? []), ...options.agents]) : known
  if (!options.agents && ask) agents = await askAgents(known)
  if (agents.length === 0) agents = ['claude-code']

  print(`\n${paint('bold', 'Framework')}  ${preset.name}`)
  print(`${paint('bold', 'Agents')}     ${agents.join(', ')}\n`)

  const packageManager = options.packageManager ?? manifest?.packageManager
  const plan = buildPlan(project, { preset, agents, manifest, ...(options.seedOverview ? { seedOverview: true } : {}), mcp }).map(
    // Asking for the official files also covers the ones that an earlier --keep, or an edit, made yours.
    (change): Change => (options.onConflict === 'overwrite' && change.action === 'customized' ? { ...change, action: 'conflict' } : change),
  )
  const sources = activeSources(project, preset)
  const before = chosenSkills(preset, manifest)
  const picked = options.chosenSkills ?? (options.kinds ? skillsOfKinds(preset, options.kinds) : options.pickSkills ? await pickSkills(project, preset, sources, before, options.capture) : undefined)
  const chosen = picked ?? before
  const skills = options.skills ? planSkills(project, sources, preset.skills, agents, manifest, chosen) : []
  printPlan(plan)
  if (mcp.length > 0) printServers(project, preset, agents, mcp)
  for (const item of ignoredHarness(project, plan)) {
    const { message, fix } = explainIgnored(item)
    print(paint('yellow', `\nWarning: ${printable(`${message} ${fix}`)} koder does not change it.`))
  }
  printSkillsPlan(skills)
  print()

  if (options.dryRun) return print('Dry run: nothing was changed.')

  const pending = plan.some((change) => !['unchanged', 'customized'].includes(change.action)) || skills.some(({ command }) => command) || String(chosen) !== String(before)
  if (ask && pending && !answer(await confirm({ message: 'Apply this plan?' }))) return print('Nothing was changed.')

  const resolutions = await resolveConflicts(plan.filter((change) => change.action === 'conflict'), options, ask)
  const result = await finishWriting(() => applyPlan(project, plan, manifest, { preset: preset.id, agents, ...(packageManager ? { packageManager } : {}), ...(chosen ? { chosen } : {}), mcp }, resolutions))
  for (const backup of result.backups) print(paint('dim', `  Backup saved in ${backup}`))

  await installSkills(project, result.manifest, skills, agents, run, `The harness is in place. Run "${koderCommand('add')}" again to retry only that step.`)

  print(pending ? paint('green', `Done. ${result.written.length} files written.`) : 'Everything is up to date.')
  const notes = agents.flatMap((id) => {
    const adapter = findAdapter(id)
    return adapter ? (adapter.notes ?? []) : [`${id} gets AGENTS.md and skills. koder has no adapter for its subagents, commands or MCP yet.`]
  })
  if (options.skills) printUnselected(project, manifest, agents, picked)
  if (pending) for (const note of notes) print(paint('dim', `Note: ${note}`))
}
