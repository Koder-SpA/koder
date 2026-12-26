import type { EcosystemId, TaskOverrides } from '../ecosystems/types.js'
import type { McpServer } from '../harness/types.js'
import type { Command } from '../lib/exec.js'
import type { PackageManager, Project } from '../lib/project.js'
import type { MobilePlatform } from './mobile.js'

export type NewOptions = { name: string; cwd: string; packageManager: PackageManager; skipInstall: boolean; agents: string[] }

/** `version` runs before the generator, because some systems ship a stub that only asks to install the real program. */
export type Requirement = { name: string; version: string[]; matches: RegExp; install: string }

/** One repository with official skills. Only from the organization of the framework, the language or the tool. */
export type SkillSource = {
  /** `owner/repository` in GitHub. */
  source: string
  /** The ones that koder recommends. */
  names: string[]
  /** Names of its skills. In a source with `needs` or `company`, it also decides which ones can be chosen, so it must not match skills of another source. */
  pattern: RegExp
  /** npm packages. The source counts only when `package.json` declares one of them. */
  needs?: string[]
  /**
   * Set when the publisher is the company that owns the framework, and not the project itself.
   * koder offers these skills and never installs them unless someone chooses them.
   */
  company?: { name: string; owns: string }
}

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
  /** Official skills, installed with `npx skills add`. Empty when there are none. One source at most, without `needs` or `company`, is the one of the framework. */
  skills: SkillSource[]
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
