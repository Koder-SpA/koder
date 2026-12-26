import { stripVTControlCharacters } from 'node:util'
import { findAdapter } from '../agents/index.js'
import type { CaptureCommand, Command } from '../lib/exec.js'
import { isObject, parseJsonc } from '../lib/json.js'
import type { Project } from '../lib/project.js'
import type { Preset } from '../presets/index.js'
import type { Manifest } from './manifest.js'

export type SkillInfo = { name: string; description: string }

/** Names come from a repository or from the manifest and end up in a command line. */
const isSkillName = (name: string): boolean => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)

function npxSkills(blocksNpm: boolean, args: string[]): Pick<Command, 'command' | 'args'> {
  // --force only skips that check of npm. The skills CLI does not install dependencies.
  return { command: 'npx', args: ['--yes', ...(blocksNpm ? ['--force'] : []), 'skills@1', ...args] }
}

/** What the team chose for this framework, or undefined when it follows the list of koder. */
export function chosenSkills(preset: Preset, manifest: Manifest | null): string[] | undefined {
  return manifest?.preset === preset.id ? manifest.skills.chosen?.filter(isSkillName) : undefined
}

/** `npx skills add` replaces a skill with the same name, so the ones that came from somewhere else are left out. */
export function userSkills(project: Project, preset: Preset, names: string[], agents: string[], manifest: Manifest | null): string[] {
  const lock = parseJsonc(project.read('skills-lock.json') ?? '{}').value
  const locked = isObject(lock) && isObject(lock.skills) ? lock.skills : {}
  // The skills CLI always writes to `.agents/skills`, and links the folders of other agents to it.
  const dirs = new Set(['.agents/skills', ...agents.flatMap((id) => findAdapter(id)?.skillsDir ?? [])])
  return names.filter((name) => {
    const entry = Object.hasOwn(locked, name) ? locked[name] : undefined
    const official = manifest?.skills.names.includes(name) || (isObject(entry) && entry.source === preset.skills?.source)
    return !official && [...dirs].some((dir) => project.exists(`${dir}/${name}`))
  })
}

/** The `npx skills add` command for what is still missing, or null. */
export function skillsCommand(project: Project, preset: Preset, wanted: string[], agents: string[], manifest: Manifest | null): Command | null {
  if (!preset.skills) return null
  const own = userSkills(project, preset, wanted, agents, manifest)
  const names = wanted.filter((name) => !own.includes(name))
  const has = (agent: string, name: string): boolean => {
    const adapter = findAdapter(agent)
    if (adapter) return project.exists(`${adapter.skillsDir}/${name}/SKILL.md`)
    // koder does not know where other agents keep skills, so it relies on what it installed before.
    return (manifest?.skills.agents.includes(agent) && manifest.skills.names.includes(name)) ?? false
  }
  const missingNames = names.filter((name) => agents.some((agent) => !has(agent, name)))
  const missingAgents = agents.filter((agent) => names.some((name) => !has(agent, name)))
  if (missingNames.length === 0) return null
  return {
    ...npxSkills(project.blocksNpm, ['add', preset.skills.source, '--skill', ...missingNames, '--agent', ...missingAgents, '--project', '--yes', '--no-telemetry']),
    cwd: project.root,
  }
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
