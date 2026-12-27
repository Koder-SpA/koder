import { confirm, groupMultiselect, intro } from '@clack/prompts'
import { detectAgents, findAdapter } from '../agents/index.js'
import { applyPlan, saveManifest } from '../harness/apply.js'
import { hasHarness, manifestPreset, readManifest, type Manifest } from '../harness/manifest.js'
import { activeSources, chosenSkills, kindOf, listCommand, listSkills, namesOfKinds, planSkills, recommendedNames, SKILL_KINDS, sourceLabel, sourceOf, type SkillInfo, type SkillKind, type SkillStep } from '../harness/skills.js'
import { KoderError } from '../lib/errors.js'
import { captureCommand, formatCommand, INTERRUPTED, runCommand, type CaptureCommand, type RunCommand } from '../lib/exec.js'
import { koderCommand } from '../lib/package-info.js'
import { readProject, type Project } from '../lib/project.js'
import { paint, print } from '../lib/ui.js'
import { finishWriting } from '../lib/write.js'
import type { Preset, SkillSource } from '../presets/index.js'
import { answer, askAgents, interactive, parseAgents, resolvePreset } from './ask.js'

export type SkillsOptions = {
  path: string
  agents?: string[]
  framework?: string
  /** Takes the skills of these kinds instead of asking. */
  kinds?: SkillKind[]
  yes?: boolean
  dryRun: boolean
  run?: RunCommand
  capture?: CaptureCommand
}

export const PICK_NEEDS_TERMINAL =
  `Choosing skills needs a terminal, and it cannot be used with --yes. Without it, "${koderCommand('add --yes')}" installs the skills that koder recommends, and "--skills-from" takes them by kind.`

/** Keeps each option on one line. The rest of the line is the checkbox and the name. */
function shorten(text: string, name: string): string {
  const room = Math.min(110, Math.max(20, (process.stdout.columns ?? 80) - name.length - 10))
  return text.length > room ? `${text.slice(0, room - 1).trimEnd()}…` : text
}

const nothingToChoose = (preset: Preset): void => print(`${preset.name} has no official skills for what this project uses, so there is nothing to choose.`)

const KIND_TITLES = { project: 'Of the project itself', company: 'Of the company that owns the framework', dependency: 'By dependency' } satisfies Record<SkillKind, string>

/** Reads `--skills-from project,company`. */
export function parseKinds(values: string[]): SkillKind[] {
  const words = [...new Set(values.flatMap((value) => value.split(',')).map((word) => word.trim()).filter(Boolean))]
  const unknown = words.find((word) => !SKILL_KINDS.some((kind) => kind === word))
  if (unknown || words.length === 0) throw new KoderError(`--skills-from does not accept "${unknown ?? ''}". Use ${SKILL_KINDS.join(', ')}, separated by commas.`, 2)
  return SKILL_KINDS.filter((kind) => words.includes(kind))
}

/** The answer of `--skills-from`. It stops when it would leave the project without skills by mistake. */
export function skillsOfKinds(preset: Preset, kinds: SkillKind[]): string[] {
  const names = namesOfKinds(preset, kinds)
  if (names.length === 0) throw new KoderError(`koder has no skills of the kind ${kinds.join(' or ')} for ${preset.name}. To install none, use --no-skills.`, 2)
  const empty = kinds.filter((kind) => !preset.skills.some((item) => kindOf(item) === kind))
  if (empty.length > 0) print(paint('dim', `Note: koder has no skills of the kind ${empty.join(' or ')} for ${preset.name}.`))
  return names
}

/**
 * Asks which skills of the official sources to install, grouped by kind. Choosing a kind chooses all its skills. Undefined means that nothing was chosen,
 * because there is no official source or none can be read now.
 */
export async function pickSkills(
  project: Pick<Project, 'root' | 'blocksNpm'>,
  preset: Preset,
  sources: SkillSource[],
  current: string[] | undefined,
  capture: CaptureCommand = captureCommand,
): Promise<string[] | undefined> {
  if (sources.length === 0) {
    nothingToChoose(preset)
    return undefined
  }
  print(`Reading the skills of ${sources.map(({ source }) => source).join(', ')}. This can take a minute.`)
  const readings = sources.map((item) => ({ item, command: listCommand(item.source, project.root, project.blocksNpm) }))
  for (const { command } of readings) print(paint('dim', `$ ${formatCommand(command)}`))
  const lists = await Promise.all(readings.map(async ({ item, command }) => ({ item, published: await listSkills(command, capture) })))

  // The ones of a source that the project cannot use now stay in the choice, in case it uses it later.
  const kept = (current ?? []).filter((name) => {
    const owner = sourceOf(preset.skills, name)
    return owner !== undefined && !sources.includes(owner)
  })
  const selected: string[] = []
  const groups: Record<string, { value: string; label: string; hint: string }[]> = {}
  // In the order of the kinds, so that the ones of the project go first.
  const ordered = SKILL_KINDS.flatMap((kind) => lists.filter(({ item }) => kindOf(item) === kind))
  for (const { item, published } of ordered) {
    const { source } = item
    const recommended = recommendedNames(item)
    const mine = current ? current.filter((name) => sourceOf(preset.skills, name) === item) : recommended
    if (!published) {
      print(paint('yellow', `koder could not read ${source}. Check your connection. It keeps ${current ? 'your last choice' : 'its own list'}: ${mine.join(', ') || 'none'}.\n`))
      kept.push(...mine)
      continue
    }
    // A source about a tool can also have skills to maintain that tool.
    const available = published.filter(({ name }) => sourceOf(preset.skills, name) === item)
    const gone = mine.filter((name) => !available.some((skill) => skill.name === name))
    if (gone.length > 0) print(paint('yellow', `${source} no longer publishes ${gone.join(', ')}.`))
    selected.push(...mine.filter((name) => !gone.includes(name)))
    const option = ({ name, description }: SkillInfo): (typeof groups)[string][number] => {
      const hints = [...(recommended.includes(name) ? ['recommended'] : []), ...(item.needs ? [sourceLabel(item)] : []), description]
      return { value: name, label: name, hint: shorten(hints.join(' · '), name) }
    }
    const same = ordered.filter((other) => other.published && kindOf(other.item) === kindOf(item)).map((other) => other.item)
    const title = `${item.company ? `Of ${item.company.name}, the company that owns ${item.company.owns}` : KIND_TITLES[kindOf(item)]} (${same.map((other) => other.source).join(', ')})`
    const options = [...(groups[title] ?? []), ...[...available.filter(({ name }) => recommended.includes(name)), ...available.filter(({ name }) => !recommended.includes(name))].map(option)]
    if (options.length > 0) groups[title] = options
  }
  if (Object.keys(groups).length === 0) return undefined
  const picked = answer(
    await groupMultiselect({ message: `Official skills of ${preset.name}. A title chooses all of its group`, options: groups, initialValues: selected, required: false }),
  )
  return [...picked, ...kept].sort()
}

export function printSkillsPlan(steps: SkillStep[]): void {
  for (const { command, source, label, own } of steps) {
    if (command) {
      print(`\n${paint('bold', 'Then runs')}  ${formatCommand(command)}`)
      print(paint('dim', `           Official source: https://github.com/${source}, ${label}`))
    }
    if (own.length > 0) print(paint('dim', `\nKept: ${own.join(', ')}. You already have ${own.length === 1 ? 'a skill' : 'skills'} with that name that did not come from ${source}.`))
  }
}

/**
 * Installs what is missing and records it. The manifest is already saved, so a failure can be retried.
 * A source that fails does not stop the others.
 */
export async function installSkills(project: Project, manifest: Manifest, steps: SkillStep[], agents: string[], run: RunCommand, retry: string): Promise<void> {
  const pending = steps.flatMap(({ command, ...step }) => (command ? [{ ...step, command }] : []))
  if (pending.length === 0) return
  const names = new Set(manifest.skills.names)
  const failed: { source: string; code: number }[] = []
  for (const { source, command, names: official } of pending) {
    print(paint('dim', `$ ${formatCommand(command)}`))
    const code = await run(command)
    if (code === 0) for (const name of official) names.add(name)
    else failed.push({ source, code })
    if (code === INTERRUPTED) break
  }
  // The agents count only when every source worked. Otherwise the next run would skip the ones without a known folder.
  // One that was left out of this command keeps its place only while there is no skill that it lacks.
  const others = names.size === manifest.skills.names.length ? manifest.skills.agents.filter((id) => !agents.includes(id)) : []
  saveManifest(project, { ...manifest, skills: { ...manifest.skills, names: [...names].sort(), agents: failed.length > 0 ? manifest.skills.agents : [...agents, ...others] } })
  if (failed.length === 0) return
  const list = failed.map(({ source, code }) => `${source} (exit code ${code})`).join(', ')
  throw new KoderError(`Installing the skills failed: ${list}. ${retry}`, failed.some(({ code }) => code === INTERRUPTED) ? INTERRUPTED : 1)
}

/** koder never deletes a skill, so it says how to do it. */
export function printUnselected(project: Project, manifest: Manifest | null, agents: string[], chosen: string[] | undefined): void {
  if (!chosen) return
  const dirs = ['.agents/skills', ...agents.flatMap((id) => findAdapter(id)?.skillsDir ?? [])]
  const left = (manifest?.skills.names ?? []).filter((name) => !chosen.includes(name) && dirs.some((dir) => project.exists(`${dir}/${name}`)))
  if (left.length > 0) print(paint('dim', `Note: you left out ${left.join(', ')}, but koder does not delete skills. To remove them, run "npx skills remove ${left.join(' ')}".`))
}

/** `koder skills`: only the skills, without touching the rest of the harness. */
export async function chooseSkills(options: SkillsOptions): Promise<void> {
  const project = readProject(options.path)
  if (!project.exists('.')) throw new KoderError(`${options.path} does not exist.`, 2)
  const ask = interactive(options.yes ?? false)
  // With the kinds in the command, a script needs no terminal.
  if (!ask && !(options.kinds && (options.yes || options.dryRun))) throw new KoderError(PICK_NEEDS_TERMINAL, 2)
  if (ask) intro('koder skills')

  const manifest = readManifest(project)
  const preset = options.framework ? resolvePreset(options.framework) : manifestPreset(project, manifest)
  if (hasHarness(manifest) && manifest.preset !== preset.id) {
    throw new KoderError(`The harness of this project is for "${manifest.preset}". Run "${koderCommand(`add --framework ${preset.id}`)}" to change it first.`, 2)
  }
  const sources = activeSources(project, preset)
  if (sources.length === 0) return nothingToChoose(preset)

  // The ones in the command are the whole answer, even when the project has more.
  const known = parseAgents(options.agents ?? [...(manifest?.agents ?? []), ...(hasHarness(manifest) ? [] : detectAgents(project))])
  const agents = known.length > 0 ? known : ask ? await askAgents(['claude-code']) : ['claude-code']
  if (agents.length === 0) throw new KoderError('Choose at least one agent.', 2)

  const before = chosenSkills(preset, manifest)
  const picked = options.kinds ? skillsOfKinds(preset, options.kinds) : await pickSkills(project, preset, sources, before, options.capture)
  const chosen = picked ?? before
  const plan = planSkills(project, sources, preset.skills, agents, manifest, chosen)
  printSkillsPlan(plan)
  print(`\n${paint('bold', 'Agents')}     ${agents.join(', ')}`)
  print()
  if (options.dryRun) return print('Dry run: nothing was changed.')

  const changed = String(chosen) !== String(before)
  if (!plan.some(({ command }) => command) && !changed) {
    printUnselected(project, manifest, agents, chosen)
    return print('Everything is up to date.')
  }
  if (ask && !answer(await confirm({ message: 'Apply this plan?' }))) return print('Nothing was changed.')
  const recorded = manifest?.agents ?? []
  // An agent of the harness has files. One that only gets skills must not look like it lost them.
  const { manifest: saved } = await finishWriting(() => applyPlan(
    project,
    [],
    manifest,
    { preset: preset.id, agents: hasHarness(manifest) ? manifest.agents : [...new Set([...recorded, ...agents])], ...(manifest?.packageManager ? { packageManager: manifest.packageManager } : {}), ...(chosen ? { chosen } : {}) },
    new Map(),
  ))
  await installSkills(project, saved, plan, agents, options.run ?? runCommand, `Your choice is saved. Run "${koderCommand('skills')}" again to retry.`)
  print(paint('green', 'Done. Your choice is saved in .koder/harness.json.'))
  printUnselected(project, manifest, agents, chosen)
}
