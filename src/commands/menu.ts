import { intro, log, note, select } from '@clack/prompts'
import { homedir } from 'node:os'
import { adapters, detectAgents, findAdapter } from '../agents/index.js'
import { diagnose } from '../doctor/index.js'
import { detectEcosystem } from '../ecosystems/index.js'
import { hasHarness, MANIFEST_PATH, manifestPreset, readManifest } from '../harness/manifest.js'
import { activeSources, sourceLabel } from '../harness/skills.js'
import { Cancelled, KoderError } from '../lib/errors.js'
import { koderCommand, koderVersion } from '../lib/package-info.js'
import { readProject } from '../lib/project.js'
import { printable } from '../lib/text.js'
import { print } from '../lib/ui.js'
import { presets, type Preset } from '../presets/index.js'
import { NODE_SKILLS } from '../presets/skill-sources.js'
import { add } from './add.js'
import { answer, interactive } from './ask.js'
import { doctor } from './doctor.js'
import { addServers } from './mcp.js'
import { create } from './new.js'
import { chooseSkills } from './skills.js'

export type MenuAction = 'new' | 'add' | 'doctor' | 'skills' | 'mcp' | 'supported' | 'help' | 'exit'

/** What koder knows about the current folder before asking anything. */
export type Situation = {
  name: string
  framework: string
  officialSkills: boolean
  agents: string[]
  harness: boolean
  score: number
  label: string
}

export type Menu = {
  /** Lines about the project, or null outside of one. */
  summary: string[] | null
  options: { value: MenuAction; label: string; hint?: string }[]
  initial: MenuAction
}

export type MenuIO = {
  /** Rejects with `Cancelled` when the user closes the menu. */
  choose: (menu: Menu) => Promise<MenuAction>
  /** True when the last question was closed with Ctrl+C, and not with Esc. */
  interrupted: () => boolean
  run: Record<Exclude<MenuAction, 'exit'>, () => Promise<void>>
  notify: (message: string) => void
}

/** Null when the folder is not a project. The home folder never is, even with agent settings inside. */
export function readSituation(path: string): Situation | null {
  const project = readProject(path)
  const isProject = detectEcosystem(project) !== null || ['.git', 'AGENTS.md', MANIFEST_PATH].some((file) => project.exists(file))
  if (!isProject || project.root === homedir()) return null
  const { score, label } = diagnose(path)
  let harness = true
  let preset = manifestPreset(project, null)
  try {
    const manifest = readManifest(project)
    harness = hasHarness(manifest)
    preset = manifestPreset(project, manifest)
  } catch (error) {
    // The harness is there but broken, and doctor explains how to fix it.
    if (!(error instanceof KoderError)) throw error
  }
  const agents = detectAgents(project).map((id) => findAdapter(id)!.name)
  return { name: project.name, framework: preset.name, officialSkills: activeSources(project, preset).length > 0, agents, harness, score, label }
}

export function buildMenu(situation: Situation | null): Menu {
  const skillsHint = !situation ? 'inside a project' : situation.officialSkills ? `official skills of ${situation.framework}` : `${situation.framework} has no official ones`
  return {
    summary: situation && [
      `Project    ${printable(situation.name)}`,
      `Framework  ${situation.framework}`,
      `Agents     ${situation.agents.join(', ') || 'none found'}`,
      `Harness    ${situation.harness ? 'installed' : 'not installed'}`,
      `Score      ${situation.score}/100, ${situation.label}`,
    ],
    options: [
      { value: 'new', label: 'Create a new project', hint: koderCommand('new') },
      { value: 'add', label: situation?.harness ? 'Update the harness of this project' : 'Add the harness to this project', hint: koderCommand('add') },
      { value: 'doctor', label: 'Check how ready this project is for agents', hint: koderCommand('doctor') },
      { value: 'skills', label: 'Choose skills', hint: `${koderCommand('skills')} · ${skillsHint}` },
      { value: 'mcp', label: 'Add MCP servers', hint: `${koderCommand('mcp')} · official ones, of services and frameworks` },
      { value: 'supported', label: 'See the supported agents and frameworks' },
      { value: 'help', label: 'Help' },
      { value: 'exit', label: 'Exit' },
    ],
    initial: !situation ? 'new' : situation.harness ? 'doctor' : 'add',
  }
}

/** Runs one action. The informative ones, and Esc inside an action, go back to the menu. */
export async function runMenu(menu: Menu, io: MenuIO): Promise<void> {
  let current = menu
  for (;;) {
    const action = await io.choose(current)
    if (action === 'exit') return
    // The summary is shown once, and the last action stays selected.
    current = { ...menu, summary: null, initial: action }
    try {
      await io.run[action]()
      if (action !== 'supported' && action !== 'help') return
    } catch (error) {
      if (!(error instanceof Cancelled) || io.interrupted()) throw error
      io.notify(`${error.message} Back to the menu.`)
    }
  }
}

/** The tools that every JavaScript project can have are listed once, below. */
function skillsOf({ skills }: Preset): string {
  const sources = skills.filter((item) => !NODE_SKILLS.includes(item)).map((item) => `${item.source}${item.needs || item.company ? ` (${sourceLabel(item)})` : ''}`)
  return sources.length > 0 ? `skills from ${sources.join(', ')}` : ''
}

function printSupported(): void {
  print('\nAgents')
  for (const { id, name } of adapters) print(`  ${name.padEnd(20)} ${id}`)
  print('  Any other agent of "npx skills" gets AGENTS.md and skills.\n\nFrameworks')
  for (const preset of presets) {
    if (preset.id !== 'generic') print(`  ${preset.name.padEnd(20)} ${preset.id.padEnd(12)} ${skillsOf(preset)}`.trimEnd())
  }
  print('  Any other project gets a general harness.\n\nSkills for the tools of a project')
  for (const item of NODE_SKILLS) print(`  ${item.source.padEnd(33)} ${sourceLabel(item)}`)
  print()
}

/** The menu needs a person. Pipes, CI and --yes get the help instead. */
export function canOpenMenu(): boolean {
  return interactive(false) && !process.env.CI
}

export async function openMenu(help: string): Promise<void> {
  const cwd = process.cwd()
  let lastKey: { name?: string; ctrl?: boolean } = {}
  const remember = (_text: unknown, key: typeof lastKey | undefined): void => void (lastKey = key ?? {})
  // The prompts report Esc and Ctrl+C as the same cancellation.
  process.stdin.on('keypress', remember)
  intro(`koder ${koderVersion()}`)
  const situation = readSituation(cwd)
  if (!situation) log.info('There is no project in this folder.')
  try {
    await runMenu(buildMenu(situation), {
      choose: async ({ summary, options, initial }) => {
        if (summary) note(summary.join('\n'), 'This folder')
        return answer(await select({ message: 'What do you want to do?', options, initialValue: initial }))
      },
      interrupted: () => lastKey.ctrl === true && lastKey.name === 'c',
      notify: (message) => log.info(message),
      run: {
        new: () => create({ cwd, yes: false, dryRun: false, skills: true, skipInstall: false }),
        add: () => add({ path: cwd, yes: false, dryRun: false, skills: true }),
        doctor: () => doctor({ path: cwd, format: 'text', codeHealth: false }),
        skills: () => chooseSkills({ path: cwd, dryRun: false }),
        mcp: () => addServers({ path: cwd, yes: false, dryRun: false }),
        supported: async () => printSupported(),
        help: async () => print(`\n${help}`),
      },
    })
  } finally {
    process.stdin.off('keypress', remember)
  }
}
