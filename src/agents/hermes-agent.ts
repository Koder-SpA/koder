import { workflowSkills } from './shared.js'
import type { AgentAdapter } from './types.js'

export const hermesAgent: AgentAdapter = {
  id: 'hermes-agent',
  name: 'Hermes Agent',
  docs: [
    'https://hermesagent.com/docs/user-guide/features/context-files',
    'https://hermesagent.com/docs/user-guide/features/skills',
    'https://hermesagent.com/docs/user-guide/features/mcp',
  ],
  verified: 'docs',
  startsFeature: '/feature',
  detect: ['.hermes', '.hermes.md', 'HERMES.md'],
  skillsDir: '.agents/skills',
  localFiles: [],
  // Hermes reads AGENTS.md and project skills. It has no project files for subagents or MCP.
  write: (harness) => workflowSkills(harness),
  notes: [
    'Hermes loads project skills after you run "hermes skills trust". Its MCP servers live in ~/.hermes/config.yaml, which koder does not touch: add them with "hermes mcp add".',
  ],
}
