import type { Harness, McpServer, Output, Workflow } from '../harness/types.js'
import { withFrontmatter } from '../lib/frontmatter.js'
import type { JsonObject } from '../lib/json.js'

export function withArguments(workflow: Workflow, placeholder: string): string {
  return workflow.body.replaceAll('{{arguments}}', placeholder)
}

/**
 * Agents without project commands of their own load skills, most of them from
 * `.agents/skills`, so each workflow becomes a skill there.
 */
export function workflowSkills(harness: Harness, dir = '.agents/skills'): Output[] {
  return harness.workflows.map((workflow) => ({
    kind: 'file',
    path: `${dir}/${workflow.name}/SKILL.md`,
    content: withFrontmatter(
      { name: workflow.name, description: workflow.description },
      withArguments(workflow, "the request in the user's message"),
    ),
  }))
}

export function mcpServers(servers: McpServer[], http: (url: string) => JsonObject): JsonObject {
  return Object.fromEntries(
    servers.map((server) => [server.name, 'url' in server ? http(server.url) : { command: server.command, args: server.args }]),
  )
}
