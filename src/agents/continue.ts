import type { Output } from '../harness/types.js'
import { withFrontmatter } from '../lib/frontmatter.js'
import { mcpServers, workflowSkills } from './shared.js'
import type { AgentAdapter } from './types.js'

export const continueDev: AgentAdapter = {
  id: 'continue',
  name: 'Continue',
  docs: [
    'https://docs.continue.dev/customize/deep-dives/rules',
    'https://docs.continue.dev/customize/deep-dives/mcp',
    // The documentation does not list the instruction files or the skill folders. The source does.
    'https://github.com/continuedev/continue/blob/main/core/config/markdown/loadMarkdownRules.ts',
    'https://github.com/continuedev/continue/blob/main/core/config/markdown/loadMarkdownSkills.ts',
  ],
  detect: ['.continue', '.continuerules'],
  skillsDir: '.continue/skills',
  mcp: { path: () => '.continue/mcpServers/mcp.json', servers: 'mcpServers' },
  localFiles: [],
  // Continue reads AGENTS.md. The files in .continue/agents are whole assistants, not subagents.
  write: (harness): Output[] => [
    ...workflowSkills(harness, '.continue/skills'),
    ...harness.rules.map((rule) => ({
      kind: 'file' as const,
      path: `.continue/rules/${rule.name}.md`,
      content: withFrontmatter(
        { name: rule.name, description: rule.description, globs: rule.paths, alwaysApply: false },
        rule.body,
      ),
    })),
    {
      kind: 'json',
      path: '.continue/mcpServers/mcp.json',
      entriesAt: 'mcpServers',
      value: { mcpServers: mcpServers(harness.mcp, (url) => ({ type: 'http', url })) },
    },
  ],
  notes: [
    'Continue is no longer maintained: 2.0.0 was its last release. Only its editor extensions read the MCP servers and the path rules of the project. The CLI ("cn") does not, and it drops the text after /feature: ask for "the feature skill" in a normal message.',
  ],
}
