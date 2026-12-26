import { join } from 'node:path'
import { expect } from 'vitest'
import { create } from '../src/commands/new.js'
import { diagnose } from '../src/doctor/index.js'
import { projectTasks, type TaskKind } from '../src/ecosystems/index.js'
import { probe, runCommand, type Command } from '../src/lib/exec.js'
import { readProject } from '../src/lib/project.js'
import { detectPreset, findPreset } from '../src/presets/index.js'
import { fakeSkills, runAdd, snapshot, tempDir, tempProject } from './helpers.js'

/** True when the tests may use the network and the computer has everything the generator needs. */
export function canGenerate(framework: string): boolean {
  const requires = findPreset(framework)?.requires ?? []
  return !process.env.KODER_OFFLINE && requires.every(({ version, matches }) => matches.test(probe(version) ?? ''))
}

/** Runs the real generator and adds the harness, and checks that a second `koder add` changes nothing. */
export async function generate(framework: string, name: string, skipInstall = false): Promise<string> {
  const cwd = tempDir()
  const run = async (command: Command): Promise<number> => {
    if (!command.args.includes('skills@1')) return runCommand(command)
    fakeSkills(command.cwd, command.args)
    return 0
  }
  await create({ framework, name, cwd, yes: true, dryRun: false, skills: true, skipInstall, agents: ['claude-code', 'codex'], run })
  const root = join(cwd, name)
  expect(detectPreset(readProject(root)).id).toBe(framework)
  const before = snapshot(root)
  await runAdd(root)
  expect(snapshot(root)).toEqual(before)
  return root
}

/** Runs the documented commands of a project and returns the ones that failed. */
export async function failingTasks(root: string, kinds: TaskKind[]): Promise<string[]> {
  const project = readProject(root)
  const failed: string[] = []
  for (const kind of kinds) {
    const task = projectTasks(project, detectPreset(project)).find((item) => item.kind === kind)
    const [command = '', ...args] = task?.command ?? []
    if (!task || (await runCommand({ command, args, cwd: root })) !== 0) failed.push(task ? task.command.join(' ') : `${kind}: no command`)
  }
  return failed
}

export const rulesOf = (root: string): string[] => diagnose(root).findings.map(({ rule }) => rule)

/** Framework and commands that koder finds in a project with these files. */
export function inspect(files: Record<string, string>): { id: string; commands: string[] } {
  const project = readProject(tempProject(files))
  const preset = detectPreset(project)
  return { id: preset.id, commands: projectTasks(project, preset).map(({ command }) => command.join(' ')) }
}
