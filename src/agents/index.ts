import type { Project } from '../lib/project.js'
import { claudeCode } from './claude-code.js'
import { codex } from './codex.js'
import { cursor } from './cursor.js'
import { geminiCli } from './gemini-cli.js'
import { hermesAgent } from './hermes-agent.js'
import { opencode } from './opencode.js'
import { pi } from './pi.js'
import type { AgentAdapter } from './types.js'

export type { AgentAdapter } from './types.js'

/** Agents with a full adapter. Any other id gets AGENTS.md plus skills through `npx skills`. */
export const adapters: AgentAdapter[] = [claudeCode, codex, opencode, cursor, geminiCli, pi, hermesAgent]

export function findAdapter(id: string): AgentAdapter | undefined {
  return adapters.find((adapter) => adapter.id === id)
}

export function detectAgents(project: Project): string[] {
  return adapters.filter((adapter) => adapter.detect.some((path) => project.exists(path))).map((adapter) => adapter.id)
}
