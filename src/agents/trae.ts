import type { Output } from '../harness/types.js'
import { withFrontmatter } from '../lib/frontmatter.js'
import { mcpServers, withArguments } from './shared.js'
import type { AgentAdapter } from './types.js'

const DISALLOWED = { read: 'Write, Edit, Bash', check: 'Write, Edit', write: null }

export const trae: AgentAdapter = {
  id: 'trae',
  name: 'Trae',
  docs: [
    'https://docs.trae.ai/ide/rules',
    'https://docs.trae.ai/ide/subagents',
    'https://docs.trae.ai/ide/slash-commands',
    'https://docs.trae.ai/ide/add-mcp-servers',
    'https://docs.trae.ai/ide/skills',
  ],
  verified: 'docs',
  startsFeature: '/feature',
  detect: ['.trae'],
  skillsDir: '.trae/skills',
  roles: { dir: '.trae/agents', extension: '.md', required: ['name', 'description'] },
  commands: { dir: '.trae/commands', extension: '.md', required: [] },
  mcp: { path: () => '.trae/mcp.json', servers: 'mcpServers' },
  localFiles: [],
  write: (harness): Output[] => [
    ...harness.roles.map((role) => ({
      kind: 'file' as const,
      path: `.trae/agents/${role.name}.md`,
      content: withFrontmatter(
        {
          name: role.name,
          description: role.description,
          ...(DISALLOWED[role.access] ? { disallowedTools: DISALLOWED[role.access] } : {}),
        },
        role.body,
      ),
    })),
    ...harness.workflows.map((workflow) => ({
      kind: 'file' as const,
      path: `.trae/commands/${workflow.name}.md`,
      // The documentation describes no placeholder for the text after the command.
      content: withFrontmatter(
        { name: workflow.name, description: workflow.description },
        withArguments(workflow, "the request in the user's message"),
      ),
    })),
    ...harness.rules.map((rule) => ({
      kind: 'file' as const,
      path: `.trae/rules/${rule.name}.md`,
      content: withFrontmatter({ alwaysApply: false, globs: rule.paths.join(',') }, rule.body),
    })),
    {
      kind: 'json',
      path: '.trae/mcp.json',
      entriesAt: 'mcpServers',
      value: { mcpServers: mcpServers(harness.mcp, (url) => ({ url })) },
    },
  ],
  notes: [
    'Turn on three things in the Trae settings: "Include AGENTS.md in the context" (Rules & Memories), "Enable Subagents Directory" (Beta) and the project MCP servers (MCP).',
  ],
}
