import type { Harness, Output } from '../harness/types.js'
import type { Project } from '../lib/project.js'

/** Where a piece lives and how `koder doctor` should validate it. */
export type PieceFormat = {
  dir: string
  extension: '.md' | '.toml'
  /** Fields without which the agent ignores the file. */
  required: string[]
}

export type AgentAdapter = {
  /** The id used by `npx skills add --agent`. */
  id: string
  name: string
  /** Official pages used to verify the formats below. */
  docs: string[]
  /** `cli`: a generated project was opened with the real program. `docs`: only the documentation was checked. */
  verified: 'cli' | 'docs'
  /** What the user types to start the feature workflow. */
  startsFeature: string
  /** Any of these paths means the project already uses the agent. */
  detect: string[]
  /** For agents whose files also have other uses, so finding them is not enough. */
  detectIn?: (project: Project) => boolean
  /** Project directory where `npx skills` installs skills for this agent. */
  skillsDir: string
  roles?: PieceFormat
  commands?: PieceFormat
  /** Returns the path of the project MCP file. */
  mcp?: { path: (project: Project) => string; servers: 'mcpServers' | 'context_servers' | 'opencode' | 'codex' | 'vibe' }
  /** Files that hold personal settings and must not be committed. */
  localFiles: string[]
  /** Everything the agent needs besides AGENTS.md, in its own format. */
  write: (harness: Harness, project: Project) => Output[]
  /** What the user must know or do by hand. */
  notes?: string[]
}
