import type { Output } from '../harness/types.js'
import { withFrontmatter } from '../lib/frontmatter.js'
import { mcpServers, withArguments } from './shared.js'
import type { AgentAdapter } from './types.js'

const TOOLS = { read: 'read, grep, find, ls', check: 'read, grep, find, ls, bash', write: null }

export const pi: AgentAdapter = {
  id: 'pi',
  name: 'Pi',
  docs: [
    'https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/configuration.md',
    'https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/prompt-templates.md',
    'https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/mcp.md',
    'https://github.com/earendil-works/pi/blob/main/packages/coding-agent/examples/extensions/subagent/README.md',
  ],
  verified: 'cli',
  startsFeature: '/feature',
  detect: ['.pi'],
  skillsDir: '.agents/skills',
  roles: { dir: '.pi/agents', extension: '.md', required: ['name', 'description'] },
  commands: { dir: '.pi/prompts', extension: '.md', required: [] },
  mcp: { path: () => '.pi/mcp.json', servers: 'mcpServers' },
  localFiles: [],
  write: (harness): Output[] => [
    ...harness.roles.map((role) => ({
      kind: 'file' as const,
      path: `.pi/agents/${role.name}.md`,
      content: withFrontmatter(
        { name: role.name, description: role.description, ...(TOOLS[role.access] ? { tools: TOOLS[role.access] } : {}) },
        role.body,
      ),
    })),
    ...harness.workflows.map((workflow) => ({
      kind: 'file' as const,
      path: `.pi/prompts/${workflow.name}.md`,
      content: withFrontmatter(
        { description: workflow.description, 'argument-hint': workflow.argumentHint },
        withArguments(workflow, '$ARGUMENTS'),
      ),
    })),
    { kind: 'json', path: '.pi/mcp.json', entriesAt: 'mcpServers', value: { mcpServers: mcpServers(harness.mcp, (url) => ({ url })) } },
  ],
  notes: [
    'Pi loads .pi/ only after you trust the project. It has no subagents of its own: .pi/agents needs the official subagent extension. Without it, the workflows run each role in order.',
  ],
}
