import type { Project } from '../lib/project.js'
import type { Preset } from '../presets/types.js'
import { go } from './go.js'
import { java } from './java.js'
import { node } from './node.js'
import { php } from './php.js'
import { python } from './python.js'
import { ruby } from './ruby.js'
import { task } from './task.js'
import type { Ecosystem, EcosystemId, Task, TaskKind } from './types.js'

export type { Ecosystem, EcosystemId, Expected, Task, TaskKind, TaskOverrides } from './types.js'

export const ecosystems: Ecosystem[] = [node, python, php, ruby, java, go]
const ORDER: TaskKind[] = ['install', 'dev', 'lint', 'typecheck', 'test', 'e2e', 'build']

/**
 * Files that settle the language even next to a package.json, which many of these projects
 * have only for their assets. A Gemfile or a requirements.txt does not: Node projects carry them too.
 */
const DECISIVE: [string, Ecosystem][] = [
  ['go.mod', go],
  ['pom.xml', java],
  ['composer.json', php],
  ['pyproject.toml', python],
  ['manage.py', python],
]

/** The language of a project without a supported framework, or null when nothing declares one. */
export function detectEcosystem(project: Project): Ecosystem | null {
  const decisive = DECISIVE.find(([file]) => project.exists(file))
  return decisive?.[1] ?? ecosystems.find(({ manifests }) => manifests.some((file) => project.exists(file))) ?? null
}

/** The ecosystem to use, or null when the project has none of its files yet. */
export function ecosystemOf(project: Project, preset: Pick<Preset, 'ecosystem'>): Ecosystem | null {
  if (preset.ecosystem === 'detect') return detectEcosystem(project)
  const ecosystem = findEcosystem(preset.ecosystem)
  return manifestOf(project, ecosystem) ? ecosystem : null
}

export function findEcosystem(id: EcosystemId = 'node'): Ecosystem {
  return ecosystems.find((ecosystem) => ecosystem.id === id)!
}

/** The file that declares the project, for reports. */
export function manifestOf(project: Project, ecosystem: Ecosystem): string | null {
  return ecosystem.manifests.find((file) => project.exists(file)) ?? null
}

/** The commands of the ecosystem with the changes of the framework, in the order of AGENTS.md. */
export function projectTasks(project: Project, preset: Pick<Preset, 'ecosystem' | 'tasks'>): Task[] {
  const ecosystem = ecosystemOf(project, preset)
  if (!ecosystem) return []
  const overrides = preset.tasks?.(project) ?? {}
  const kept = ecosystem.tasks(project).filter(({ kind }) => !(kind in overrides))
  const added = ORDER.flatMap((kind) => (overrides[kind] ? [task(kind, overrides[kind])] : []))
  return [...kept, ...added].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))
}
