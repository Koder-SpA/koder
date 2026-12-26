import { confirm, intro, multiselect } from '@clack/prompts'
import { detectAgents, findAdapter } from '../agents/index.js'
import { applyPlan, saveManifest } from '../harness/apply.js'
import { hasHarness, manifestPreset, readManifest, type Manifest } from '../harness/manifest.js'
import { chosenSkills, listCommand, listSkills, skillsCommand, userSkills, type SkillInfo } from '../harness/skills.js'
import { KoderError } from '../lib/errors.js'
import { captureCommand, formatCommand, runCommand, type CaptureCommand, type Command, type RunCommand } from '../lib/exec.js'
import { readProject, type Project } from '../lib/project.js'
import { paint, print } from '../lib/ui.js'
import type { Preset } from '../presets/index.js'
import { answer, askAgents, interactive, parseAgents, resolvePreset } from './ask.js'

export type SkillsOptions = {
  path: string
  agents?: string[]
  framework?: string
  dryRun: boolean
  run?: RunCommand
  capture?: CaptureCommand
}

export const PICK_NEEDS_TERMINAL =
  'Choosing skills needs a terminal, and it cannot be used with --yes. Without it, "koder add --yes" installs the skills that koder recommends.'

/** Keeps each option on one line. The rest of the line is the checkbox and the name. */
function shorten(text: string, name: string): string {
  const room = Math.min(110, Math.max(20, (process.stdout.columns ?? 80) - name.length - 10))
  return text.length > room ? `${text.slice(0, room - 1).trimEnd()}…` : text
}

/**
 * Asks which skills of the official source to install. Undefined means that nothing was chosen,
 * because there is no official source or it cannot be read now.
 */
export async function pickSkills(
  project: Pick<Project, 'root' | 'blocksNpm'>,
  preset: Preset,
  current: string[] | undefined,
  capture: CaptureCommand = captureCommand,
): Promise<string[] | undefined> {
  if (!preset.skills) {
    print(`${preset.name} has no official skills, so there is nothing to choose.`)
    return undefined
  }
  const { source, names: recommended } = preset.skills
  const command = listCommand(source, project.root, project.blocksNpm)
  print(`Reading the skills of ${source}. This can take a minute.`)
  print(paint('dim', `$ ${formatCommand(command)}`))
  const available = await listSkills(command, capture)
  const selected = current ?? recommended
  if (!available) {
    print(paint('yellow', `koder could not read ${source}. Check your connection. It keeps ${current ? 'your last choice' : 'its own list'}: ${selected.join(', ') || 'none'}.\n`))
    return undefined
  }

  const published = (name: string): boolean => available.some((skill) => skill.name === name)
  const gone = selected.filter((name) => !published(name))
  if (gone.length > 0) print(paint('yellow', `${source} no longer publishes ${gone.join(', ')}.`))
  const option = ({ name, description }: SkillInfo): { value: string; label: string; hint: string } => ({
    value: name,
    label: name,
    hint: shorten(recommended.includes(name) ? `recommended · ${description}` : description, name),
  })
  return answer(
    await multiselect({
      message: `Official skills of ${preset.name}, from ${source}`,
      options: [...available.filter(({ name }) => recommended.includes(name)), ...available.filter(({ name }) => !recommended.includes(name))].map(option),
      initialValues: selected.filter(published),
      required: false,
    }),
  ).sort()
}

export type SkillsPlan = { command: Command | null; wanted: string[]; own: string[]; source: string }

export function planSkills(project: Project, preset: Preset, agents: string[], manifest: Manifest | null, chosen: string[] | undefined): SkillsPlan | null {
  if (!preset.skills) return null
  const wanted = chosen ?? preset.skills.names
  return {
    command: skillsCommand(project, preset, wanted, agents, manifest),
    wanted,
    own: userSkills(project, preset, wanted, agents, manifest),
    source: preset.skills.source,
  }
}

export function printSkillsPlan({ command, own, source }: SkillsPlan): void {
  if (command) {
    print(`\n${paint('bold', 'Then runs')}  ${formatCommand(command)}`)
    print(paint('dim', `           Official source: https://github.com/${source}`))
  }
  if (own.length > 0) print(paint('dim', `\nKept: ${own.join(', ')}. You already have ${own.length === 1 ? 'a skill' : 'skills'} with that name that did not come from ${source}.`))
}

/** Installs what is missing and records it. The manifest is already saved, so a failure can be retried. */
export async function installSkills(project: Project, manifest: Manifest, plan: SkillsPlan, agents: string[], run: RunCommand, retry: string): Promise<void> {
  if (!plan.command) return
  print(paint('dim', `$ ${formatCommand(plan.command)}`))
  const code = await run(plan.command)
  if (code !== 0) throw new KoderError(`Installing the skills failed (exit code ${code}). ${retry}`)
  const official = plan.wanted.filter((name) => !plan.own.includes(name))
  const names = [...new Set([...manifest.skills.names, ...official])].sort()
  saveManifest(project, { ...manifest, skills: { ...manifest.skills, names, agents } })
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
  if (!interactive(false)) throw new KoderError(PICK_NEEDS_TERMINAL, 2)
  intro('koder skills')

  const manifest = readManifest(project)
  const preset = options.framework ? resolvePreset(options.framework) : manifestPreset(project, manifest)
  if (hasHarness(manifest) && manifest.preset !== preset.id) {
    throw new KoderError(`The harness of this project is for "${manifest.preset}". Run "koder add --framework ${preset.id}" to change it first.`, 2)
  }
  if (!preset.skills) return print(`${preset.name} has no official skills, so there is nothing to choose.`)

  const known = parseAgents([...(manifest?.agents ?? []), ...(hasHarness(manifest) ? [] : detectAgents(project)), ...(options.agents ?? [])])
  const agents = known.length > 0 ? known : await askAgents(['claude-code'])
  if (agents.length === 0) throw new KoderError('Choose at least one agent.', 2)

  const before = chosenSkills(preset, manifest)
  const picked = await pickSkills(project, preset, before, options.capture)
  const chosen = picked ?? before
  const plan = planSkills(project, preset, agents, manifest, chosen)!
  printSkillsPlan(plan)
  print(`\n${paint('bold', 'Agents')}     ${agents.join(', ')}`)
  print()
  if (options.dryRun) return print('Dry run: nothing was changed.')

  const changed = String(chosen) !== String(before)
  if (!plan.command && !changed) {
    printUnselected(project, manifest, agents, chosen)
    return print('Everything is up to date.')
  }
  if (!answer(await confirm({ message: 'Apply this plan?' }))) return print('Nothing was changed.')
  // An agent of the harness has files. One that only gets skills must not look like it lost them.
  const { manifest: saved } = applyPlan(
    project,
    [],
    manifest,
    { preset: preset.id, agents: hasHarness(manifest) ? manifest.agents : agents, ...(manifest?.packageManager ? { packageManager: manifest.packageManager } : {}), ...(chosen ? { chosen } : {}) },
    new Map(),
  )
  await installSkills(project, saved, plan, agents, options.run ?? runCommand, 'Your choice is saved. Run "koder skills" again to retry.')
  print(paint('green', 'Done. Your choice is saved in .koder/harness.json.'))
  printUnselected(project, manifest, agents, chosen)
}
