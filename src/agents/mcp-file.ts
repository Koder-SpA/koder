import { parse as parseToml } from 'smol-toml'
import { isObject, parseJsonc } from '../lib/json.js'
import type { AgentAdapter } from './types.js'

/** Reads the files where agents declare their MCP servers. */

export function parseConfig(path: string, text: string): { value: unknown; error: string | null } {
  if (!path.endsWith('.toml')) return parseJsonc(text)
  try {
    return { value: parseToml(text), error: null }
  } catch (error) {
    return { value: null, error: String((error as Error).message).split('\n')[0]! }
  }
}

/** The servers by name. Undefined when there are none, and another value when the file is wrong. */
export function serverEntries(config: Record<string, unknown>, format: NonNullable<AgentAdapter['mcp']>['servers']): unknown {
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
