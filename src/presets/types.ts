import type { EcosystemId, TaskOverrides } from '../ecosystems/types.js'
import type { McpServer } from '../harness/types.js'
import type { Command } from '../lib/exec.js'
import type { PackageManager, Project } from '../lib/project.js'
import type { MobilePlatform } from './mobile.js'

export type NewOptions = { name: string; cwd: string; packageManager: PackageManager; skipInstall: boolean; agents: string[] }

/** `version` runs before the generator, because some systems ship a stub that only asks to install the real program. */
export type Requirement = { name: string; version: string[]; matches: RegExp; install: string }

/** Everything koder knows about one framework. Add a framework by adding one of these. */
export type Preset = {
  id: string
  name: string
  detect: (project: Project) => boolean
  /** Language and package manager. Node.js when it is missing. `detect` reads the files of the project. */
  ecosystem?: EcosystemId | 'detect'
  /** Commands that the framework changes, such as its own test runner. */
  tasks?: (project: Project) => TaskOverrides
  /** Adds DESIGN.md and loads it with the instructions. */
  frontend: boolean
  /** Stores where the app is signed. koder ignores their keys and certificates in Git, and doctor looks for them. */
  signs?: MobilePlatform[]
  /** Files in `harness/rules`, without extension. */
  rules: string[]
  mcp: McpServer[]
  /** Official skills, installed with `npx skills add`. Only from the organization of the framework or language, or null. */
  skills: { source: string; names: string[]; pattern: RegExp } | null
  /** Command for the `typecheck` script when a TypeScript project has none. Only for Node.js. */
  typecheck?: string
  /** What that command needs in the project. Without it, koder adds no script and doctor shows `fix`. */
  typecheckNeeds?: { met: (project: Project) => boolean; fix: string }
  /** Programs that the generator needs, besides Node.js. koder checks them and never installs them. */
  requires?: Requirement[]
  /** The ones that the generator accepts, when it does not accept all. */
  packageManagers?: PackageManager[]
  /** The generator has no way to leave the dependencies out, so `--skip-install` does nothing. */
  alwaysInstalls?: boolean
  /**
   * The official generator, or null when the preset only works with `koder add`.
   * Several commands run in order. A `cwd` that does not exist yet is created.
   */
  generator: ((options: NewOptions) => Command | Command[]) | null
  /** How to create a project by hand, when there is no generator for the terminal. */
  manual?: string
  /** First files of the official tutorial, for a generator that creates no code. Never replaces a file. */
  starter?: Record<string, string>
}
