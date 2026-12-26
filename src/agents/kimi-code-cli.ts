import type { Output } from '../harness/types.js'
import { withFrontmatter } from '../lib/frontmatter.js'
import { mcpServers, workflowSkills } from './shared.js'
import type { AgentAdapter } from './types.js'

const DISALLOWED = { read: ['Write', 'Edit', 'Bash'], check: ['Write', 'Edit'], write: null }

export const kimiCodeCli: AgentAdapter = {
  id: 'kimi-code-cli',
  name: 'Kimi Code',
  docs: [
    'https://moonshotai.github.io/kimi-code/en/customization/agents.html',
    'https://moonshotai.github.io/kimi-code/en/customization/skills.html',
    'https://moonshotai.github.io/kimi-code/en/customization/mcp.html',
  ],
  verified: 'cli',
  startsFeature: '/skill:feature',
  detect: ['.kimi-code'],
  skillsDir: '.agents/skills',
  // The name comes from the file when it is missing.
  roles: { dir: '.kimi-code/agents', extension: '.md', required: ['description'] },
  mcp: { path: () => '.kimi-code/mcp.json', servers: 'mcpServers' },
  localFiles: [],
  write: (harness): Output[] => [
    ...harness.roles.map((role) => ({
      kind: 'file' as const,
      path: `.kimi-code/agents/${role.name}.md`,
      content: withFrontmatter(
        {
          name: role.name,
          description: role.description,
          ...(DISALLOWED[role.access] ? { disallowedTools: DISALLOWED[role.access] } : {}),
        },
        // Kimi Code 2.11 gives AGENTS.md and the skills to a custom agent only through this variable.
        `\${base_prompt}\n\n${role.body}`,
      ),
    })),
    ...workflowSkills(harness),
    {
      kind: 'json',
      path: '.kimi-code/mcp.json',
      entriesAt: 'mcpServers',
      value: { mcpServers: mcpServers(harness.mcp, (url) => ({ url })) },
    },
  ],
  notes: ['Kimi Code connects the MCP servers of a project only after you trust it. Start a workflow with /skill:feature or /skill:hotfix.'],
}
