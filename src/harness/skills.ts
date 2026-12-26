import { findAdapter } from '../agents/index.js'
import type { Command } from '../lib/exec.js'
import type { Project } from '../lib/project.js'
import type { Preset } from '../presets/index.js'
import type { Manifest } from './manifest.js'

/** The `npx skills add` command for what is still missing, or null. */
export function skillsCommand(project: Project, preset: Preset, agents: string[], manifest: Manifest | null): Command | null {
  if (!preset.skills) return null
  const { source, names } = preset.skills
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
    command: 'npx',
    args: [
      '--yes',
      // Only skips that check of npm. The skills CLI does not install dependencies.
      ...(project.blocksNpm ? ['--force'] : []),
      'skills@1',
      'add',
      source,
      '--skill',
      ...missingNames,
      '--agent',
      ...missingAgents,
      '--project',
      '--yes',
      '--no-telemetry',
    ],
    cwd: project.root,
  }
}
