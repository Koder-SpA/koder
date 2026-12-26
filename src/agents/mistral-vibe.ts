import { stringify, type TomlTable } from 'smol-toml'
import type { McpServer, Output } from '../harness/types.js'
import { workflowSkills } from './shared.js'
import type { AgentAdapter } from './types.js'

const READ_TOOLS = ['read_file', 'grep', 'skill', 'web_fetch', 'web_search']
const TOOLS = { read: READ_TOOLS, check: [...READ_TOOLS, 'bash'], write: null }

function server(entry: McpServer): TomlTable {
  return 'url' in entry
    ? { transport: 'streamable-http', url: entry.url }
    : { transport: 'stdio', command: entry.command, args: entry.args }
}

export const mistralVibe: AgentAdapter = {
  id: 'mistral-vibe',
  name: 'Mistral Vibe',
  docs: [
    'https://docs.mistral.ai/vibe/code/cli/agents',
    'https://docs.mistral.ai/vibe/code/cli/skills',
    'https://docs.mistral.ai/vibe/code/cli/mcp-servers',
    'https://docs.mistral.ai/vibe/code/cli/configuration-reference',
  ],
  verified: 'cli',
  startsFeature: '/feature',
  detect: ['.vibe'],
  skillsDir: '.agents/skills',
  // Main agents can leave out every field, so none is required for all the files.
  roles: { dir: '.vibe/agents', extension: '.toml', required: [] },
  mcp: { path: () => '.vibe/config.toml', servers: 'vibe' },
  localFiles: [],
  // Vibe reads AGENTS.md and turns each skill into a slash command.
  write: (harness): Output[] => [
    ...harness.roles.map((role) => ({
      kind: 'file' as const,
      path: `.vibe/agents/${role.name}.toml`,
      content: `${stringify({
        agent_type: 'subagent',
        description: role.description,
        ...(TOOLS[role.access] ? { enabled_tools: TOOLS[role.access] } : {}),
        instructions: role.body,
      }).trim()}\n`,
    })),
    ...workflowSkills(harness),
    {
      kind: 'toml',
      path: '.vibe/config.toml',
      section: 'mcp_servers',
      list: true,
      tables: Object.fromEntries(harness.mcp.map((entry) => [entry.name, server(entry)])),
    },
  ],
  notes: ['Vibe reads AGENTS.md, .vibe/ and the project skills only in folders that you trust. Its subagents cannot use MCP servers.'],
}
