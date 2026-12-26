import type { CheckKind, Project } from '../lib/project.js'
import type { Preset } from '../presets/types.js'

export type EcosystemId = 'node' | 'python' | 'php' | 'ruby' | 'java' | 'kotlin' | 'go' | 'dart' | 'swift' | 'dotnet'

export type TaskKind = 'install' | 'dev' | 'lint' | 'typecheck' | 'test' | 'e2e' | 'build'

/** A command of the project, as a person would type it from the root. */
export type Task = {
  kind: TaskKind
  command: string[]
  /** True when a text already tells how to run it. */
  mentionedIn: (text: string) => boolean
}

/** What a preset changes in the commands of its ecosystem. `null` removes one. */
export type TaskOverrides = Partial<Record<TaskKind, string[] | null>>

/** A check that a healthy project has, and what to say when it does not. */
export type Expected = { message: string; fix: string }

/** Everything koder knows about one language and its package manager. Frameworks live in `src/presets`. */
export type Ecosystem = {
  id: EcosystemId
  name: string
  /** Files that declare the project. The first one that exists is the one that reports name. `*.sln` matches any name in the root. */
  manifests: string[]
  /** For languages that share their manifest, such as Java and Kotlin. */
  detect?: (project: Project) => boolean
  /** Commands that really exist in this project. Never list one that would fail. */
  tasks: (project: Project) => Task[]
  /** Checks that `koder doctor` asks for. Leave out what the language does not need. */
  expects: (project: Project, preset: Pick<Preset, 'typecheck' | 'typecheckNeeds'>) => Partial<Record<CheckKind, Expected>>
  /** How to say "test command" in this ecosystem. */
  testName: string
  /** One sentence for AGENTS.md about the package manager. */
  note: (project: Project) => string
  /** Environment files that its tools load, so Git must ignore them. */
  envFiles: string[]
}
