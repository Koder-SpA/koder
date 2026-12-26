import type { Output } from '../harness/types.js'
import { withFrontmatter } from '../lib/frontmatter.js'
import { mcpServers, workflowSkills } from './shared.js'
import type { AgentAdapter } from './types.js'

export const cursor: AgentAdapter = {
  id: 'cursor',
  name: 'Cursor',
  // cursor.com/docs redirects to these pages.
  docs: [
    'https://docs.grok.com/build/agents-window/subagents',
    'https://docs.grok.com/build/agents-window/rules',
    'https://docs.grok.com/build/agents-window/mcp',
    'https://docs.grok.com/build/agents-window/help/customization/skills',
  ],
  verified: 'docs',
  startsFeature: '/feature',
  detect: ['.cursor', '.cursorrules'],
  skillsDir: '.agents/skills',
  roles: { dir: '.cursor/agents', extension: '.md', required: ['description'] },
  mcp: { path: () => '.cursor/mcp.json', servers: 'mcpServers' },
  localFiles: [],
  write: (harness): Output[] => [
    ...harness.roles.map((role) => ({
      kind: 'file' as const,
      path: `.cursor/agents/${role.name}.md`,
      content: withFrontmatter(
        {
          name: role.name,
          description: role.description,
          // `readonly` also blocks shell commands that change state, such as running tests.
          ...(role.access === 'read' ? { readonly: true } : {}),
        },
        role.body,
      ),
    })),
    // Cursor is moving commands to skills, which it also runs with /name.
    ...workflowSkills(harness),
    ...harness.rules.map((rule) => ({
      kind: 'file' as const,
      path: `.cursor/rules/${rule.name}.mdc`,
      content: withFrontmatter({ globs: rule.paths.join(','), alwaysApply: false }, rule.body),
    })),
    { kind: 'json', path: '.cursor/mcp.json', entriesAt: 'mcpServers', value: { mcpServers: mcpServers(harness.mcp, (url) => ({ url })) } },
  ],
}
