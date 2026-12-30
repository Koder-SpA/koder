import type { Project } from '../lib/project.js'
import { antigravityCli } from './antigravity-cli.js'
import { claudeCode } from './claude-code.js'
import { codebuddy } from './codebuddy.js'
import { codex } from './codex.js'
import { cursor } from './cursor.js'
import { geminiCli } from './gemini-cli.js'
import { githubCopilot } from './github-copilot.js'
import { hermesAgent } from './hermes-agent.js'
import { kimiCodeCli } from './kimi-code-cli.js'
import { kiroCli } from './kiro-cli.js'
import { mistralVibe } from './mistral-vibe.js'
import { opencode } from './opencode.js'
import { pi } from './pi.js'
import { qwenCode } from './qwen-code.js'
import { trae } from './trae.js'
import type { AgentAdapter } from './types.js'
import { zed } from './zed.js'

export type { AgentAdapter } from './types.js'

/** Agents with a full adapter. Any other id gets AGENTS.md plus skills through `npx skills`. */
export const adapters: AgentAdapter[] = [
  claudeCode,
  codex,
  opencode,
  cursor,
  githubCopilot,
  geminiCli,
  pi,
  hermesAgent,
  antigravityCli,
  kiroCli,
  qwenCode,
  zed,
  mistralVibe,
  kimiCodeCli,
  trae,
  codebuddy,
]

export function findAdapter(id: string): AgentAdapter | undefined {
  return adapters.find((adapter) => adapter.id === id)
}

export function detectAgents(project: Project): string[] {
  return adapters
    .filter((adapter) => adapter.detect.some((path) => project.exists(path)) || adapter.detectIn?.(project))
    .map((adapter) => adapter.id)
}
