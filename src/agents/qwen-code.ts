import type { Output } from '../harness/types.js'
import { withFrontmatter } from '../lib/frontmatter.js'
import { mcpServers, withArguments } from './shared.js'
import type { AgentAdapter } from './types.js'

const EDIT_TOOLS = ['write_file', 'edit', 'notebook_edit']
const DISALLOWED = { read: [...EDIT_TOOLS, 'run_shell_command'], check: EDIT_TOOLS, write: null }

export const qwenCode: AgentAdapter = {
  id: 'qwen-code',
  name: 'Qwen Code',
  docs: [
    'https://qwenlm.github.io/qwen-code-docs/en/users/features/memory/',
    'https://qwenlm.github.io/qwen-code-docs/en/users/features/sub-agents/',
    'https://qwenlm.github.io/qwen-code-docs/en/users/features/commands/',
    'https://qwenlm.github.io/qwen-code-docs/en/users/features/rules/',
    'https://qwenlm.github.io/qwen-code-docs/en/users/features/mcp/',
  ],
  verified: 'cli',
  startsFeature: '/feature',
  detect: ['.qwen', 'QWEN.md'],
  skillsDir: '.agents/skills',
  roles: { dir: '.qwen/agents', extension: '.md', required: ['name', 'description'] },
  commands: { dir: '.qwen/commands', extension: '.md', required: [] },
  mcp: { path: () => '.qwen/settings.json', servers: 'mcpServers' },
  localFiles: ['.qwen/QWEN.local.md'],
  // Qwen Code reads AGENTS.md next to QWEN.md without any setting.
  write: (harness): Output[] => [
    ...harness.roles.map((role) => ({
      kind: 'file' as const,
      path: `.qwen/agents/${role.name}.md`,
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
      path: `.qwen/commands/${workflow.name}.md`,
      content: withFrontmatter({ description: workflow.description }, withArguments(workflow, '{{args}}')),
    })),
    ...harness.rules.map((rule) => ({
      kind: 'file' as const,
      path: `.qwen/rules/${rule.name}.md`,
      content: withFrontmatter({ description: rule.description, paths: rule.paths }, rule.body),
    })),
    {
      kind: 'json',
      path: '.qwen/settings.json',
      entriesAt: 'mcpServers',
      // As in Gemini CLI, `url` means SSE and `httpUrl` means streamable HTTP.
      value: { mcpServers: mcpServers(harness.mcp, (url) => ({ httpUrl: url })) },
    },
  ],
  notes: ['Qwen Code asks you to approve the MCP servers of a project the first time, or run "qwen mcp approve <name>".'],
}
