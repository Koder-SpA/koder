import { parse as parseToml } from 'smol-toml'
import { adapters } from '../../agents/index.js'
import type { AgentAdapter } from '../../agents/types.js'
import { isObject, parseJsonc } from '../../lib/json.js'
import type { DoctorContext } from '../context.js'
import { finding, type Finding } from '../rules.js'

const SETTINGS = ['.claude/settings.json', '.claude/settings.local.json']

function parseConfig(path: string, text: string): { value: unknown; error: string | null } {
  if (!path.endsWith('.toml')) return parseJsonc(text)
  try {
    return { value: parseToml(text), error: null }
  } catch (error) {
    return { value: null, error: String((error as Error).message).split('\n')[0]! }
  }
}

function serverEntries(config: Record<string, unknown>, format: NonNullable<AgentAdapter['mcp']>['servers']): unknown {
  if (format === 'mcpServers' || format === 'context_servers') return config[format]
  if (format === 'vibe') {
    const list = config.mcp_servers
    return Array.isArray(list) ? Object.fromEntries(list.map((entry, index) => [isObject(entry) ? String(entry.name ?? index) : index, entry])) : list
  }
  if (format === 'codex') return config.mcp_servers
  if (!isObject(config.mcp)) return config.mcp
  // OpenCode moved servers to `mcp.servers` and still accepts them directly under `mcp`.
  const { servers, timeout: _timeout, ...legacy } = config.mcp
  return isObject(servers) ? { ...legacy, ...servers } : legacy
}

function commandLine(server: Record<string, unknown>): string[] {
  const args = Array.isArray(server.args) ? server.args : []
  return [server.command, ...args].flat().filter((part): part is string => typeof part === 'string')
}

/** The package that npx, bunx or uvx would download, when it has no version. */
function unpinnedPackage(parts: string[]): string | null {
  const [command, ...rest] = parts
  if (!command || !/^(npx|bunx|uvx|pnpx)(\.cmd)?$/.test(command)) return null
  const name = rest.find((part) => !part.startsWith('-'))
  if (!name || /^(\.|\/|git|https?:)/.test(name)) return null
  return /.(@|==)\d/.test(name) ? null : name
}

export function checkConfig({ project }: DoctorContext): Finding[] {
  const findings: Finding[] = []
  const checked = new Set<string>()
  const load = (path: string): Record<string, unknown> | null => {
    const text = project.read(path)
    if (text === null || checked.has(path)) return null
    checked.add(path)
    const { value, error } = parseConfig(path, text)
    if (error || !isObject(value)) {
      findings.push(finding('config/invalid', path, `This file cannot be parsed${error ? `: ${error}` : ''}. The agent ignores it or fails to start.`, 'Fix the syntax.'))
      return null
    }
    return value
  }

  for (const { mcp, name: agent } of adapters) {
    if (!mcp) continue
    const path = mcp.path(project)
    const config = load(path)
    if (!config) continue
    const servers = serverEntries(config, mcp.servers)
    if (servers === undefined) continue
    if (!isObject(servers)) {
      findings.push(finding('mcp/invalid', path, 'The list of MCP servers must be an object.', `Follow the format that ${agent} documents.`))
      continue
    }
    for (const [name, server] of Object.entries(servers)) {
      if (!isObject(server)) {
        findings.push(finding('mcp/invalid', path, `The MCP server "${name}" is not an object.`, `Follow the format that ${agent} documents.`))
        continue
      }
      const parts = commandLine(server)
      const hasUrl = ['url', 'httpUrl', 'serverUrl'].some((key) => typeof server[key] === 'string')
      const keys = Object.keys(server)
      const onlyToggles = keys.length > 0 && keys.every((key) => ['enabled', 'disabled', 'exposure', 'toolExposure', 'deferred', 'enabledTools', 'disabledTools'].includes(key))
      if (parts.length === 0 && !hasUrl && !onlyToggles) {
        findings.push(finding('mcp/invalid', path, `The MCP server "${name}" has no command and no URL.`, 'Add "command" for a local server, or a URL for a remote one.'))
      }
      const loose = unpinnedPackage(parts)
      // npx runs the copy in node_modules first, so the lockfile already pins a dependency of the project.
      if (loose && !project.dependencies.has(loose)) {
        findings.push(finding('mcp/unpinned', path, `The MCP server "${name}" runs whatever version of ${loose} is newest.`, `Pin it, for example ${loose.replace(/(?<=.)@.*$/, '')}@1.2.3.`))
      }
    }
  }
  for (const path of SETTINGS) load(path)
  return findings
}
