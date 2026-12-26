import type { Output } from '../harness/types.js'
import { withFrontmatter } from '../lib/frontmatter.js'
import { mcpServers, workflowSkills } from './shared.js'
import type { AgentAdapter } from './types.js'

// The documentation warns that an unknown tool name can hang the subagent, so
// this list has only names that it shows. `send_message` returns the answer.
const READ_TOOLS = ['read_file', 'send_message']
const TOOLS = { read: READ_TOOLS, check: [...READ_TOOLS, 'run_command'], write: null }

export const antigravityCli: AgentAdapter = {
  id: 'antigravity-cli',
  name: 'Antigravity CLI',
  docs: [
    'https://antigravity.google/docs/customization-discovery',
    'https://antigravity.google/docs/rules',
    'https://antigravity.google/docs/subagents',
    'https://antigravity.google/docs/skills',
    'https://antigravity.google/docs/mcp',
  ],
  verified: 'docs',
  startsFeature: '/feature',
  // Other agents also use .agents/, so only the files that Antigravity alone reads count.
  detect: ['.agents/mcp_config.json', '.agents/agents.json', '.agents/rules.json'],
  skillsDir: '.agents/skills',
  roles: { dir: '.agents/agents', extension: '.md', required: ['name', 'description'] },
  mcp: { path: () => '.agents/mcp_config.json', servers: 'mcpServers' },
  localFiles: [],
  write: (harness): Output[] => [
    ...harness.roles.map((role) => ({
      kind: 'file' as const,
      path: `.agents/agents/${role.name}.md`,
      content: withFrontmatter(
        { name: role.name, description: role.description, ...(TOOLS[role.access] ? { tools: TOOLS[role.access] } : {}) },
        role.body,
      ),
    })),
    ...workflowSkills(harness),
    ...harness.rules.map((rule) => ({
      kind: 'file' as const,
      path: `.agents/rules/${rule.name}.md`,
      // Without a valid trigger, Antigravity discards the rule and says nothing.
      content: withFrontmatter({ trigger: 'glob', globs: rule.paths.join(', '), description: rule.description }, rule.body),
    })),
    {
      kind: 'json',
      path: '.agents/mcp_config.json',
      entriesAt: 'mcpServers',
      value: { mcpServers: mcpServers(harness.mcp, (serverUrl) => ({ serverUrl })) },
    },
  ],
}
