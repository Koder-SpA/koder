import type { Output } from '../harness/types.js'
import { withFrontmatter } from '../lib/frontmatter.js'
import { mcpServers, workflowSkills } from './shared.js'
import type { AgentAdapter } from './types.js'

const READ_TOOLS = ['read', 'search', 'web']
const TOOLS = { read: READ_TOOLS, check: [...READ_TOOLS, 'execute'], write: null }

export const githubCopilot: AgentAdapter = {
  id: 'github-copilot',
  name: 'GitHub Copilot',
  docs: [
    'https://docs.github.com/en/copilot/reference/custom-instructions-support',
    'https://docs.github.com/en/copilot/reference/custom-agents-configuration',
    'https://docs.github.com/en/copilot/concepts/agents/about-agent-skills',
    'https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers',
    'https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference',
    'https://code.visualstudio.com/docs/agent-customization/custom-instructions',
    'https://code.visualstudio.com/docs/agents/reference/mcp-configuration',
  ],
  verified: 'docs',
  startsFeature: '/feature',
  // `.github` itself says nothing about the agent.
  detect: ['.github/copilot-instructions.md', '.github/instructions', '.github/agents', '.github/prompts', '.github/skills', '.github/copilot'],
  skillsDir: '.agents/skills',
  // The name comes from the file when it is missing.
  roles: { dir: '.github/agents', extension: '.md', required: ['description'] },
  mcp: { path: () => '.mcp.json', servers: 'mcpServers' },
  localFiles: ['.github/copilot/settings.local.json'],
  // Copilot reads AGENTS.md. A .github/copilot-instructions.md would load the same rules twice, and Zed would stop reading AGENTS.md.
  write: (harness): Output[] => [
    ...harness.roles.map((role) => ({
      kind: 'file' as const,
      path: `.github/agents/${role.name}.agent.md`,
      content: withFrontmatter(
        {
          name: role.name,
          description: role.description,
          ...(TOOLS[role.access] ? { tools: TOOLS[role.access] } : {}),
          // Without this, Copilot CLI does not give AGENTS.md to a subagent.
          'include-custom-instructions': true,
        },
        role.body,
      ),
    })),
    // Prompt files work only in a mode of VS Code that is deprecated, and Copilot CLI does not read them.
    ...workflowSkills(harness),
    ...harness.rules.map((rule) => ({
      kind: 'file' as const,
      path: `.github/instructions/${rule.name}.instructions.md`,
      content: withFrontmatter({ description: rule.description, applyTo: rule.paths.join(',') }, rule.body),
    })),
    // Claude Code uses the same file with the same format. `.vscode/mcp.json` is only for the deprecated mode of VS Code.
    { kind: 'json', path: '.mcp.json', entriesAt: 'mcpServers', value: { mcpServers: mcpServers(harness.mcp, (url) => ({ type: 'http', url })) } },
  ],
  notes: [
    'Copilot reads AGENTS.md in VS Code, in Copilot CLI and in the cloud agent and code review of GitHub.com. The chats of GitHub.com, Visual Studio, JetBrains IDEs, Eclipse and Xcode do not. They read .github/copilot-instructions.md, which koder does not write.',
    'Copilot CLI loads the MCP servers of a project only after you trust its folder. The cloud agent does not read .mcp.json: an administrator adds the servers in the settings of the repository, under Copilot > MCP servers.',
  ],
}
