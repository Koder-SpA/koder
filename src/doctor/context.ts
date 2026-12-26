import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import ignore from 'ignore'
import { detectAgents, findAdapter } from '../agents/index.js'
import { readManifest } from '../harness/manifest.js'
import { KoderError } from '../lib/errors.js'
import { readProject, type Project } from '../lib/project.js'
import { normalize } from '../lib/text.js'
import { detectPreset, type Preset } from '../presets/index.js'

export type TextFile = { path: string; text: string }

export type DoctorContext = {
  project: Project
  preset: Preset
  /** Agents with files in the project. */
  agents: string[]
  /** AGENTS.md and similar files at the root. */
  instructions: TextFile[]
  /** Every text file that configures an agent. */
  files: TextFile[]
  isIgnored: (path: string) => boolean
}

const INSTRUCTION_FILES = ['AGENTS.md', 'CLAUDE.md', '.claude/CLAUDE.md', 'GEMINI.md', 'QWEN.md', 'CODEBUDDY.md', '.hermes.md', 'HERMES.md', '.cursorrules', '.github/copilot-instructions.md']
const CONFIG_FILES = ['.mcp.json', 'opencode.json', 'opencode.jsonc', 'CLAUDE.local.md', 'CODEBUDDY.local.md', 'DESIGN.md']
export const AGENT_DIRS = ['.agents', '.claude', '.codebuddy', '.codex', '.continue', '.cursor', '.gemini', '.hermes', '.kimi-code', '.kiro', '.opencode', '.pi', '.qwen', '.trae', '.vibe', '.zed']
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

/** Reads the .gitignore files from the project up to the root of the repository. */
function gitignore(root: string): (path: string) => boolean {
  const levels: { dir: string; matcher: ReturnType<typeof ignore> }[] = []
  const isRepo = (dir: string): boolean => existsSync(join(dir, '.git'))
  let top = root
  while (!isRepo(top) && dirname(top) !== top) top = dirname(top)
  if (!isRepo(top)) top = root
  for (let dir = root; ; dir = dirname(dir)) {
    const file = join(dir, '.gitignore')
    if (existsSync(file)) levels.push({ dir, matcher: ignore().add(readFileSync(file, 'utf8')) })
    if (dir === top) break
  }
  return (path) => {
    // The closest .gitignore with an opinion wins, as in Git.
    for (const { dir, matcher } of levels) {
      const result = matcher.test(relative(dir, join(root, path)).split(sep).join('/'))
      if (result.ignored) return true
      if (result.unignored) return false
    }
    return false
  }
}

/** Agents chosen with `koder add`. Some, such as Hermes, leave no folder of their own. */
function chosenAgents(project: Project): string[] {
  try {
    return (readManifest(project)?.agents ?? []).filter((id) => findAdapter(id))
  } catch (error) {
    // checkHarness reports the broken manifest.
    if (error instanceof KoderError) return []
    throw error
  }
}

export function createContext(path: string): DoctorContext {
  const project = readProject(path)
  const paths = [...INSTRUCTION_FILES, ...CONFIG_FILES, ...AGENT_DIRS.flatMap((dir) => listFiles(project.root, dir))]
  return {
    project,
    preset: detectPreset(project),
    agents: [...new Set([...detectAgents(project), ...chosenAgents(project)])],
    instructions: INSTRUCTION_FILES.flatMap((file) => readText(project.root, file)),
    files: [...new Set(paths)].flatMap((file) => readText(project.root, file)),
    isIgnored: gitignore(project.root),
  }
}
