import type { Output } from '../harness/types.js'
import { withFrontmatter } from '../lib/frontmatter.js'
import { mcpServers, workflowSkills } from './shared.js'
import type { AgentAdapter } from './types.js'

const READ_TOOLS = ['read', 'web', '@mcp']
const TOOLS = { read: READ_TOOLS, check: [...READ_TOOLS, 'shell'], write: ['*'] }

export const kiroCli: AgentAdapter = {
  id: 'kiro-cli',
  name: 'Kiro',
  docs: [
    'https://kiro.dev/docs/steering',
    'https://kiro.dev/docs/custom-agents/configuration-reference',
    'https://kiro.dev/docs/skills',
    'https://kiro.dev/docs/mcp/configuration',
  ],
  verified: 'docs',
  startsFeature: '/feature',
  detect: ['.kiro'],
  skillsDir: '.agents/skills',
  // The name comes from the file when it is missing.
  roles: { dir: '.kiro/agents', extension: '.md', required: [] },
  mcp: { path: () => '.kiro/settings/mcp.json', servers: 'mcpServers' },
  localFiles: [],
  write: (harness): Output[] => [
    ...harness.roles.map((role) => ({
      kind: 'file' as const,
      path: `.kiro/agents/${role.name}.md`,
      content: withFrontmatter(
        { name: role.name, description: role.description, tools: TOOLS[role.access], includeMcpJson: true },
        role.body,
      ),
    })),
    // The CLI also reads .agents/skills, but Kiro IDE and Kiro Web read only this folder.
    ...workflowSkills(harness, '.kiro/skills'),
    ...harness.rules.map((rule) => ({
      kind: 'file' as const,
      path: `.kiro/steering/${rule.name}.md`,
      content: withFrontmatter({ inclusion: 'fileMatch', fileMatchPattern: rule.paths }, rule.body),
    })),
    {
      kind: 'json',
      path: '.kiro/settings/mcp.json',
      entriesAt: 'mcpServers',
      value: { mcpServers: mcpServers(harness.mcp, (url) => ({ url })) },
    },
  ],
  notes: ['Kiro CLI loads the framework skills from .agents/skills. Kiro IDE and Kiro Web read only .kiro/skills, so copy there the ones you want in them.'],
}
