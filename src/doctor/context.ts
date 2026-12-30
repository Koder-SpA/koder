import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { detectAgents } from '../agents/index.js'
import { readManifest, type Manifest } from '../harness/manifest.js'
import { KoderError } from '../lib/errors.js'
import { readGitignore } from '../lib/gitignore.js'
import { readProject, type Project } from '../lib/project.js'
import { normalize } from '../lib/text.js'
import { detectPreset, type Preset } from '../presets/index.js'

export type TextFile = { path: string; text: string }

export type DoctorContext = {
  project: Project
  preset: Preset
  /** Agents with files in the project, and the ones in the manifest. */
  agents: string[]
  /** What the team picked with `koder skills`. An empty list means that it wants none. */
  chosenSkills?: string[]
  /** AGENTS.md and similar files at the root. */
  instructions: TextFile[]
  /** Every text file that configures an agent. */
  files: TextFile[]
  isIgnored: (path: string) => boolean
}

const INSTRUCTION_FILES = ['AGENTS.md', 'CLAUDE.md', '.claude/CLAUDE.md', 'GEMINI.md', 'QWEN.md', 'CODEBUDDY.md', '.hermes.md', 'HERMES.md', '.cursorrules', '.github/copilot-instructions.md']
const CONFIG_FILES = ['.mcp.json', '.github/mcp.json', 'opencode.json', 'opencode.jsonc', 'CLAUDE.local.md', 'CODEBUDDY.local.md', 'DESIGN.md']
export const AGENT_DIRS = ['.agents', '.claude', '.codebuddy', '.codex', '.cursor', '.gemini', '.github/agents', '.github/copilot', '.github/instructions', '.github/prompts', '.github/skills', '.hermes', '.kimi-code', '.kiro', '.opencode', '.pi', '.qwen', '.trae', '.vibe', '.zed']
/** Copilot shares `.github` with files that have nothing to do with agents, so only its own folders are in AGENT_DIRS. */
export const SKILL_DIRS = [...AGENT_DIRS.filter((dir) => !dir.startsWith('.github/')), '.github'].map((dir) => `${dir}/skills`)
const SKIPPED_DIRS = new Set(['node_modules', '.git', 'worktrees'])
const MAX_BYTES = 512 * 1024
const MAX_FILES = 3000

/** Lists files without following symlinks, so nothing outside the project is read. */
export function listFiles(root: string, dir: string): string[] {
  const found: string[] = []
  const pending = [join(root, dir)]
  while (pending.length > 0 && found.length < MAX_FILES) {
    const current = pending.pop()!
    if (!existsSync(current) || !statSync(current).isDirectory()) continue
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name)
      if (entry.isDirectory()) {
        if (!SKIPPED_DIRS.has(entry.name)) pending.push(path)
      } else if (entry.isFile()) {
        found.push(relative(root, path).split(sep).join('/'))
      }
    }
  }
  return found.sort()
}

function readText(root: string, path: string): TextFile[] {
  const target = join(root, path)
  const stat = statSync(target, { throwIfNoEntry: false })
  if (!stat?.isFile() || stat.size > MAX_BYTES) return []
  const text = readFileSync(target, 'utf8')
  return text.includes('\0') ? [] : [{ path, text: normalize(text) }]
}

/** The manifest, or null when it is missing or broken. checkHarness reports a broken one. */
function manifestOrNull(project: Project): Manifest | null {
  try {
    return readManifest(project)
  } catch (error) {
    if (error instanceof KoderError) return null
    throw error
  }
}

export function createContext(path: string): DoctorContext {
  const project = readProject(path)
  const manifest = manifestOrNull(project)
  // Some agents leave no folder of their own, such as Hermes and the ones without an adapter.
  const recorded = (manifest?.agents ?? []).filter((id) => /^[a-z0-9][a-z0-9-]*$/.test(id))
  const ignoredBy = readGitignore(project.root)
  const paths = [...INSTRUCTION_FILES, ...CONFIG_FILES, ...AGENT_DIRS.flatMap((dir) => listFiles(project.root, dir))]
  return {
    project,
    preset: detectPreset(project),
    agents: [...new Set([...detectAgents(project), ...recorded])],
    ...(manifest?.skills.chosen ? { chosenSkills: manifest.skills.chosen } : {}),
    instructions: INSTRUCTION_FILES.flatMap((file) => readText(project.root, file)),
    files: [...new Set(paths)].flatMap((file) => readText(project.root, file)),
    isIgnored: (file) => ignoredBy(file) !== null,
  }
}
