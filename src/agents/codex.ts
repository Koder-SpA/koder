import { stringify, type TomlTable } from 'smol-toml'
import type { McpServer } from '../harness/types.js'
import { workflowSkills } from './shared.js'
import type { AgentAdapter } from './types.js'

function server(entry: McpServer): TomlTable {
  return 'url' in entry ? { url: entry.url } : { command: entry.command, args: entry.args }
}

export const codex: AgentAdapter = {
  id: 'codex',
  name: 'Codex',
  docs: [
    'https://learn.chatgpt.com/docs/agent-configuration/subagents',
    'https://learn.chatgpt.com/docs/build-skills',
    'https://learn.chatgpt.com/docs/extend/mcp',
  ],
  verified: 'cli',
  startsFeature: '$feature',
  detect: ['.codex'],
  skillsDir: '.agents/skills',
  roles: { dir: '.codex/agents', extension: '.toml', required: ['name', 'description', 'developer_instructions'] },
  mcp: { path: () => '.codex/config.toml', servers: 'codex' },
  localFiles: [],
  write: (harness) => [
    // Agent files cannot restrict the sandbox, so the role text carries the limits.
    ...harness.roles.map((role) => ({
      kind: 'file' as const,
      path: `.codex/agents/${role.name}.toml`,
      content: `${stringify({ name: role.name, description: role.description, developer_instructions: role.body }).trim()}\n`,
    })),
    ...workflowSkills(harness),
    {
      kind: 'toml',
      path: '.codex/config.toml',
      section: 'mcp_servers',
      tables: Object.fromEntries(harness.mcp.map((entry) => [entry.name, server(entry)])),
    },
  ],
  notes: ['Codex reads .codex/ only in projects you have marked as trusted. Start a workflow with $feature or $hotfix.'],
}
