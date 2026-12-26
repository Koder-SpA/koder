import type { McpServer } from '../harness/types.js'
import type { Command } from '../lib/exec.js'
import type { PackageManager, Project } from '../lib/project.js'

export type NewOptions = { name: string; cwd: string; packageManager: PackageManager; skipInstall: boolean }

/** Everything koder knows about one framework. Add a framework by adding one of these. */
export type Preset = {
  id: string
  name: string
  detect: (project: Project) => boolean
  /** Adds DESIGN.md and loads it with the instructions. */
  frontend: boolean
  /** Files in `harness/rules`, without extension. */
  rules: string[]
  mcp: McpServer[]
  /** Official skills, installed with `npx skills add`. */
  skills: { source: string; names: string[]; pattern: RegExp } | null
  /** Command for the `typecheck` script when a TypeScript project has none. */
  typecheck: string
  /** The official generator, or null when the preset only works with `koder add`. */
  generator: ((options: NewOptions) => Command) | null
}
