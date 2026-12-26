import type { Output } from '../harness/types.js'
import { isObject, parseJsonc } from '../lib/json.js'
import { mcpServers, workflowSkills } from './shared.js'
import type { AgentAdapter } from './types.js'

const SETTINGS = '.zed/settings.json'

export const zed: AgentAdapter = {
  id: 'zed',
  name: 'Zed',
  docs: [
    'https://zed.dev/docs/ai/instructions',
    'https://zed.dev/docs/ai/skills',
    'https://zed.dev/docs/ai/mcp',
    'https://zed.dev/docs/reference/all-settings#context-servers',
  ],
  verified: 'docs',
  startsFeature: '/feature',
  detect: [],
  // Many teams keep only editor settings in .zed, which says nothing about the agent.
  detectIn: (project) => {
    const { value } = parseJsonc(project.read(SETTINGS) ?? '{}')
    return isObject(value) && ['agent', 'context_servers'].some((key) => Object.hasOwn(value, key))
  },
  skillsDir: '.agents/skills',
  mcp: { path: () => SETTINGS, servers: 'context_servers' },
  localFiles: [],
  // Zed reads AGENTS.md. Its subagents have no project files.
  write: (harness): Output[] => [
    ...workflowSkills(harness),
    {
      kind: 'json',
      path: SETTINGS,
      entriesAt: 'context_servers',
      value: { context_servers: mcpServers(harness.mcp, (url) => ({ url })) },
    },
  ],
  notes: [
    'Zed reads only the first instruction file it finds. If the project has .rules, .cursorrules, .windsurfrules, .clinerules, AGENT.md or .github/copilot-instructions.md, it ignores AGENTS.md.',
  ],
}
