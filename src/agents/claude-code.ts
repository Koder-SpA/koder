import type { Output } from '../harness/types.js'
import { withFrontmatter } from '../lib/frontmatter.js'
import { mcpServers, withArguments } from './shared.js'
import type { AgentAdapter } from './types.js'

const DISALLOWED = {
  read: 'Write, Edit, NotebookEdit, Bash',
  check: 'Write, Edit, NotebookEdit',
  write: null,
}

export const claudeCode: AgentAdapter = {
  id: 'claude-code',
  name: 'Claude Code',
  docs: [
    'https://code.claude.com/docs/en/memory',
    'https://code.claude.com/docs/en/sub-agents',
    'https://code.claude.com/docs/en/skills',
    'https://code.claude.com/docs/en/mcp',
  ],
  verified: 'cli',
  startsFeature: '/feature',
  detect: ['.claude', 'CLAUDE.md', 'CLAUDE.local.md'],
  skillsDir: '.claude/skills',
  roles: { dir: '.claude/agents', extension: '.md', required: ['name', 'description'] },
  commands: { dir: '.claude/commands', extension: '.md', required: [] },
  mcp: { path: () => '.mcp.json', servers: 'mcpServers' },
  localFiles: ['.claude/settings.local.json', 'CLAUDE.local.md'],
  write: (harness): Output[] => [
    // Claude Code ignores AGENTS.md as soon as a CLAUDE.md exists, unless it is imported.
    { kind: 'imports', path: 'CLAUDE.md', files: harness.instructions },
    ...harness.roles.map((role) => ({
      kind: 'file' as const,
      path: `.claude/agents/${role.name}.md`,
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
      path: `.claude/commands/${workflow.name}.md`,
      content: withFrontmatter(
        { description: workflow.description, 'argument-hint': workflow.argumentHint },
        withArguments(workflow, '$ARGUMENTS'),
      ),
    })),
    ...harness.rules.map((rule) => ({
      kind: 'file' as const,
      path: `.claude/rules/${rule.name}.md`,
      content: withFrontmatter({ paths: rule.paths }, rule.body),
    })),
    {
      kind: 'json',
      path: '.claude/settings.json',
      value: {
        permissions: {
          deny: [
            'Read(./.env)',
            'Read(./.env.local)',
            'Read(./.env.*.local)',
            'Read(./.env.production)',
            'Bash(git push --force *)',
            'Bash(git push -f *)',
          ],
        },
      },
    },
    { kind: 'json', path: '.mcp.json', entriesAt: 'mcpServers', value: { mcpServers: mcpServers(harness.mcp, (url) => ({ type: 'http', url })) } },
  ],
}
