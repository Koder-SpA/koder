import type { TomlTable } from 'smol-toml'
import type { BlockStyle } from '../lib/block.js'
import type { JsonObject } from '../lib/json.js'

/** read: no edits, no shell. check: no edits, shell allowed. write: everything. */
export type Access = 'read' | 'check' | 'write'
export type Role = { name: string; description: string; access: Access; body: string }
/** `body` contains `{{arguments}}` where the text typed by the user goes. */
export type Workflow = { name: string; description: string; argumentHint: string; body: string }
export type Rule = { name: string; description: string; paths: string[]; body: string }
export type McpServer = { name: string; url: string } | { name: string; command: string; args: string[] }

/** The harness before it is translated to the format of each agent. */
export type Harness = {
  roles: Role[]
  workflows: Workflow[]
  rules: Rule[]
  mcp: McpServer[]
  /** Files that every session should load. AGENTS.md is always first. */
  instructions: string[]
}

export type Output =
  /** A file owned by koder. */
  | { kind: 'file'; path: string; content: string }
  /** Created once and owned by the user from then on. */
  | { kind: 'seed'; path: string; content: string }
  /** A managed block inside a file owned by the user. */
  | { kind: 'block'; path: string; style: BlockStyle; content: string; intro?: string }
  /** `@file` imports, added only when the file does not have them yet. */
  | { kind: 'imports'; path: string; files: string[] }
  /** Keys added to a JSON file. Existing values always win, and entries under `entriesAt` are never mixed. */
  | { kind: 'json'; path: string; value: JsonObject; entriesAt?: string }
  /** Tables added to a TOML file. Existing tables always win. With `list`, each one is a `[[section]]` with a `name`. */
  | { kind: 'toml'; path: string; section: string; tables: Record<string, TomlTable>; list?: boolean }
