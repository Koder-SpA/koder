import { withFrontmatter } from '../lib/frontmatter.js'
import type { JsonObject } from '../lib/json.js'
import type { McpServer } from '../harness/types.js'
import type { Project } from '../lib/project.js'
import { withArguments } from './shared.js'
import type { AgentAdapter } from './types.js'

// OpenCode merges every file it finds, so koder adds to the one already in use.
function configPath(project: Project): string {
  const known = ['.opencode/opencode.jsonc', '.opencode/opencode.json', 'opencode.jsonc', 'opencode.json']
  return known.find((path) => project.exists(path)) ?? 'opencode.json'
}

// The V2 docs use a `permissions` list, but OpenCode 1.19 ignores it without a warning.
// Both read this form, so it is the only one that really blocks the tools today.
const PERMISSION: Record<string, JsonObject> = {
  read: { permission: { edit: 'deny', bash: 'deny' } },
  check: { permission: { edit: 'deny' } },
  write: {},
}

function server(entry: McpServer): JsonObject {
  return 'url' in entry ? { type: 'remote', url: entry.url } : { type: 'local', command: [entry.command, ...entry.args] }
}

export const opencode: AgentAdapter = {
  id: 'opencode',
  name: 'OpenCode',
  docs: [
    'https://opencode.ai/docs/agents/',
    // The field `permission` below is in the documentation of V1.
    'https://opencode.ai/v1/docs/agents/',
    'https://opencode.ai/docs/commands/',
    'https://opencode.ai/docs/mcp-servers/',
    'https://opencode.ai/config.json',
  ],
  startsFeature: '/feature',
  detect: ['.opencode', 'opencode.json', 'opencode.jsonc'],
  skillsDir: '.agents/skills',
  roles: { dir: '.opencode/agents', extension: '.md', required: ['description'] },
  commands: { dir: '.opencode/commands', extension: '.md', required: [] },
  mcp: { path: configPath, servers: 'opencode' },
  localFiles: [],
  write: (harness, project) => [
    ...harness.roles.map((role) => ({
      kind: 'file' as const,
      path: `.opencode/agents/${role.name}.md`,
      content: withFrontmatter({ description: role.description, mode: 'subagent', ...PERMISSION[role.access] }, role.body),
    })),
    ...harness.workflows.map((workflow) => ({
      kind: 'file' as const,
      path: `.opencode/commands/${workflow.name}.md`,
      content: withFrontmatter({ description: workflow.description }, withArguments(workflow, '$ARGUMENTS')),
    })),
    {
      kind: 'json',
      path: configPath(project),
      entriesAt: 'mcp.servers',
      value: {
        $schema: 'https://opencode.ai/config.json',
        mcp: {
          servers: Object.fromEntries(harness.mcp.map((entry) => [entry.name, server(entry)])),
        },
      },
    },
  ],
}
