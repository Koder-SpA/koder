import type { Output } from '../harness/types.js'
import { withFrontmatter } from '../lib/frontmatter.js'
import { mcpServers, withArguments } from './shared.js'
import type { AgentAdapter } from './types.js'

const EDIT_TOOLS = ['Write', 'Edit', 'MultiEdit', 'NotebookEdit']
const DISALLOWED = { read: [...EDIT_TOOLS, 'Bash', 'PowerShell'], check: EDIT_TOOLS, write: null }

export const codebuddy: AgentAdapter = {
  id: 'codebuddy',
  name: 'CodeBuddy',
  docs: [
    'https://www.codebuddy.ai/docs/cli/memory',
    'https://www.codebuddy.ai/docs/cli/sub-agents',
    'https://www.codebuddy.ai/docs/cli/slash-commands',
    'https://www.codebuddy.ai/docs/cli/mcp',
    'https://www.codebuddy.ai/docs/cli/skills',
  ],
  verified: 'cli',
  startsFeature: '/feature',
  detect: ['.codebuddy', 'CODEBUDDY.md', 'CODEBUDDY.local.md'],
  skillsDir: '.codebuddy/skills',
  roles: { dir: '.codebuddy/agents', extension: '.md', required: ['name', 'description'] },
  commands: { dir: '.codebuddy/commands', extension: '.md', required: [] },
  mcp: { path: () => '.mcp.json', servers: 'mcpServers' },
  localFiles: ['.codebuddy/settings.local.json', 'CODEBUDDY.local.md'],
  write: (harness, project): Output[] => [
    // CodeBuddy reads AGENTS.md only while there is no CODEBUDDY.md.
    ...(project.exists('CODEBUDDY.md') ? [{ kind: 'imports' as const, path: 'CODEBUDDY.md', files: harness.instructions }] : []),
    ...harness.roles.map((role) => ({
      kind: 'file' as const,
      path: `.codebuddy/agents/${role.name}.md`,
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
      path: `.codebuddy/commands/${workflow.name}.md`,
      content: withFrontmatter(
        { description: workflow.description, 'argument-hint': workflow.argumentHint },
        withArguments(workflow, '$ARGUMENTS'),
      ),
    })),
    ...harness.rules.map((rule) => ({
      kind: 'file' as const,
      path: `.codebuddy/rules/${rule.name}.md`,
      content: withFrontmatter({ alwaysApply: false, paths: rule.paths.join(', ') }, rule.body),
    })),
    // Claude Code uses the same file with the same format.
    { kind: 'json', path: '.mcp.json', entriesAt: 'mcpServers', value: { mcpServers: mcpServers(harness.mcp, (url) => ({ type: 'http', url })) } },
  ],
  notes: ['CodeBuddy asks you to approve the MCP servers of a project the first time it connects to them.'],
}
