import { stripVTControlCharacters } from 'node:util'
import { findAdapter } from '../agents/index.js'
import type { CaptureCommand, Command } from '../lib/exec.js'
import { isObject, parseJsonc } from '../lib/json.js'
import type { Project } from '../lib/project.js'
import type { Preset, SkillSource } from '../presets/index.js'
import type { Manifest } from './manifest.js'

export type SkillInfo = { name: string; description: string }

/** Names come from a repository or from the manifest and end up in a command line. */
const isSkillName = (name: string): boolean => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)

function npxSkills(blocksNpm: boolean, args: string[]): Pick<Command, 'command' | 'args'> {
  // --force only skips that check of npm. The skills CLI does not install dependencies.
  return { command: 'npx', args: ['--yes', ...(blocksNpm ? ['--force'] : []), 'skills@1', ...args] }
}

/** The sources whose skills this project can use. The ones with `needs` count only when it declares one of those packages. */
export function activeSources(project: Pick<Project, 'dependencies'>, preset: Preset): SkillSource[] {
  return preset.skills.filter(({ needs }) => !needs || needs.some((name) => project.dependencies.has(name)))
}

/** Who publishes a skill, or why koder recommends it. The names are the values of `--skills-from`. */
export const SKILL_KINDS = ['project', 'company', 'dependency'] as const
export type SkillKind = (typeof SKILL_KINDS)[number]

export const kindOf = ({ needs, company }: SkillSource): SkillKind => (company ? 'company' : needs ? 'dependency' : 'project')

/** Says where a source comes from, next to its name. */
export function sourceLabel({ needs = [], company }: SkillSource): string {
  if (company) return `of ${company.name}, the company that owns ${company.owns}`
  return needs.length > 0 ? `only with ${needs.join(' or ')}` : 'of the project itself'
}

/** The source of the framework itself, if it has one. */
export const frameworkSource = (preset: Preset): SkillSource | undefined => preset.skills.find((item) => kindOf(item) === 'project')

/** What koder installs when nobody chose. The skills of a company wait until someone asks for them. */
export const recommendedNames = (item: SkillSource): string[] => (item.company ? [] : item.names)

/** The skills of koder for some kinds, as if someone had chosen them. Those of a package that is not there yet wait for it. */
export const namesOfKinds = (preset: Preset, kinds: SkillKind[]): string[] =>
  preset.skills.filter((item) => kinds.includes(kindOf(item))).flatMap(({ names }) => names).sort()

/**
 * Where a skill comes from. The manifest keeps only names, so the source of the framework owns
 * every name that is not in the pattern of another source.
 */
export function sourceOf(sources: SkillSource[], name: string): SkillSource | undefined {
  return sources.find((item) => kindOf(item) !== 'project' && item.pattern.test(name)) ?? sources.find((item) => kindOf(item) === 'project')
}

/** What the team chose for this framework, or undefined when it follows the list of koder. */
export function chosenSkills(preset: Preset, manifest: Manifest | null): string[] | undefined {
  return manifest?.preset === preset.id ? manifest.skills.chosen?.filter(isSkillName) : undefined
}

/** `npx skills add` replaces a skill with the same name, so the ones that came from somewhere else are left out. */
function userSkills(project: Project, source: string, names: string[], agents: string[], manifest: Manifest | null): string[] {
  const lock = parseJsonc(project.read('skills-lock.json') ?? '{}').value
  const locked = isObject(lock) && isObject(lock.skills) ? lock.skills : {}
  // The skills CLI always writes to `.agents/skills`, and links the folders of other agents to it.
  const dirs = new Set(['.agents/skills', ...agents.flatMap((id) => findAdapter(id)?.skillsDir ?? [])])
  return names.filter((name) => {
    const entry = Object.hasOwn(locked, name) ? locked[name] : undefined
    const official = manifest?.skills.names.includes(name) || (isObject(entry) && entry.source === source)
    return !official && [...dirs].some((dir) => project.exists(`${dir}/${name}`))
  })
}

/** What one source adds to the project. `command` is null when nothing is missing. */
export type SkillStep = { source: string; label: string; command: Command | null; names: string[]; own: string[] }

function planSource(project: Project, item: SkillSource, wanted: string[], agents: string[], manifest: Manifest | null): SkillStep {
  const { source } = item
  const label = sourceLabel(item)
  const own = userSkills(project, source, wanted, agents, manifest)
  const names = wanted.filter((name) => !own.includes(name))
  const has = (agent: string, name: string): boolean => {
    const adapter = findAdapter(agent)
    if (adapter) return project.exists(`${adapter.skillsDir}/${name}/SKILL.md`)
    // koder does not know where other agents keep skills, so it relies on what it installed before.
    return (manifest?.skills.agents.includes(agent) && manifest.skills.names.includes(name)) ?? false
  }
  const missingNames = names.filter((name) => agents.some((agent) => !has(agent, name)))
  const missingAgents = agents.filter((agent) => names.some((name) => !has(agent, name)))
  if (missingNames.length === 0) return { source, label, command: null, names, own }
  const command = {
    ...npxSkills(project.blocksNpm, ['add', source, '--skill', ...missingNames, '--agent', ...missingAgents, '--project', '--yes', '--no-telemetry']),
    cwd: project.root,
  }
  return { source, label, command, names, own }
}

/**
 * One step for each source with something to install. `chosen` replaces the list of koder.
 * A chosen skill waits while the project does not declare the package that it is about.
 */
export function planSkills(project: Project, sources: SkillSource[], all: SkillSource[], agents: string[], manifest: Manifest | null, chosen: string[] | undefined): SkillStep[] {
  return sources.flatMap((item) => {
    const wanted = chosen ? chosen.filter((name) => sourceOf(all, name) === item) : recommendedNames(item)
    return wanted.length > 0 ? [planSource(project, item, wanted, agents, manifest)] : []
  })
}

/** Reads the source without installing. Laravel keeps its skills in a folder that only `--full-depth` finds. */
export function listCommand(source: string, cwd: string, blocksNpm: boolean): Command {
  return {
    ...npxSkills(blocksNpm, ['add', source, '--list', '--full-depth', '--no-telemetry']),
    cwd,
    // Git asks for a password when a repository does not exist, and nobody could see that question.
    env: { GIT_TERMINAL_PROMPT: '0' },
  }
}

/** The CLI has no JSON for `--list`: names have four spaces after the bar, and descriptions six. */
export function parseSkillList(output: string): SkillInfo[] {
  const text = stripVTControlCharacters(output)
  const start = text.indexOf('Available Skills')
  if (start < 0) return []
  const skills: SkillInfo[] = []
  for (const line of text.slice(start).split(/\r?\n/)) {
    const [, indent = '', content = ''] = /^│( +)(.*)$/.exec(line) ?? []
    // Written by a third party and shown in a terminal.
    const clean = content.replace(/\p{Cc}/gu, '').trim()
    if (indent.length === 4) skills.push({ name: clean, description: '' })
    else if (indent.length > 4 && skills.length > 0) skills.at(-1)!.description = `${skills.at(-1)!.description} ${clean}`.trim()
  }
  return skills.filter(({ name }, index) => isSkillName(name) && skills.findIndex((other) => other.name === name) === index)
}

/** Skills that the source publishes now, or null when it cannot be read. */
export async function listSkills(command: Command, capture: CaptureCommand): Promise<SkillInfo[] | null> {
  const { code, output } = await capture(command)
  const skills = code === 0 ? parseSkillList(output) : []
  return skills.length > 0 ? skills : null
}
