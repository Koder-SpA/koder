import { stringify } from 'smol-toml'
import type { Output } from '../harness/types.js'
import { withFrontmatter } from '../lib/frontmatter.js'
import type { JsonObject } from '../lib/json.js'
import { mcpServers, withArguments } from './shared.js'
import type { AgentAdapter } from './types.js'

const READ_TOOLS = ['read_file', 'read_many_files', 'list_directory', 'glob', 'grep_search', 'web_fetch', 'google_web_search', 'mcp_*']
const TOOLS: Record<string, JsonObject> = {
  read: { tools: READ_TOOLS },
  check: { tools: [...READ_TOOLS, 'run_shell_command'] },
  write: {},
}

export const geminiCli: AgentAdapter = {
  id: 'gemini-cli',
  name: 'Gemini CLI',
  docs: [
    'https://geminicli.com/docs/cli/gemini-md/',
    'https://geminicli.com/docs/core/subagents/',
    'https://geminicli.com/docs/cli/custom-commands/',
    'https://geminicli.com/docs/tools/mcp-server/',
  ],
  verified: 'cli',
  startsFeature: '/feature',
  detect: ['.gemini', 'GEMINI.md'],
  skillsDir: '.agents/skills',
  roles: { dir: '.gemini/agents', extension: '.md', required: ['name', 'description'] },
  commands: { dir: '.gemini/commands', extension: '.toml', required: ['prompt'] },
  mcp: { path: () => '.gemini/settings.json', servers: 'mcpServers' },
  localFiles: [],
  write: (harness): Output[] => [
    ...harness.roles.map((role) => ({
      kind: 'file' as const,
      path: `.gemini/agents/${role.name}.md`,
      content: withFrontmatter({ name: role.name, description: role.description, ...TOOLS[role.access] }, role.body),
    })),
    ...harness.workflows.map((workflow) => ({
      kind: 'file' as const,
      path: `.gemini/commands/${workflow.name}.toml`,
      content: `${stringify({ description: workflow.description, prompt: withArguments(workflow, '{{args}}') }).trim()}\n`,
    })),
    {
      kind: 'json',
      path: '.gemini/settings.json',
      entriesAt: 'mcpServers',
      value: {
        // Gemini CLI reads only GEMINI.md unless it is told otherwise.
        context: { fileName: ['AGENTS.md', 'GEMINI.md'] },
        // In this file `url` means SSE and `httpUrl` means streamable HTTP.
        mcpServers: mcpServers(harness.mcp, (url) => ({ httpUrl: url })),
      },
    },
  ],
}
