import { isObject, parseJsonc } from '../lib/json.js'
import { KoderError } from '../lib/errors.js'
import { detectPreset, findPreset, type Preset } from '../presets/index.js'
import { PACKAGE_MANAGERS, type PackageManager, type Project } from '../lib/project.js'

export const MANIFEST_PATH = '.koder/harness.json'
/** Version of the manifest format, not of the harness content. */
const SCHEMA = 1

export type Manifest = {
  /** Version of koder that last wrote the harness. */
  koder: string
  preset: string
  agents: string[]
  /** Chosen in `koder new`. A lockfile or a declared package manager wins over it. */
  packageManager?: PackageManager
  /**
   * Skills installed with `npx skills`, and the agents that got them.
   * `chosen` replaces the list of koder for this preset. It is missing until someone uses the selector.
   */
  skills: { names: string[]; agents: string[]; chosen?: string[] }
  /** Servers that the team added from the catalog of koder, so that an agent added later gets them too. */
  mcp?: string[]
  /** Hash of the official content last accepted for each file or managed block. */
  files: Record<string, string>
}

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []

export function readManifest(project: Project): Manifest | null {
  const text = project.read(MANIFEST_PATH)
  if (text === null) return null
  const { value, error } = parseJsonc(text)
  if (error || !isObject(value)) throw new KoderError(`${MANIFEST_PATH} is not valid JSON. Restore it from Git, or delete it to start over.`)
  if (typeof value.schema === 'number' && value.schema > SCHEMA) {
    throw new KoderError('This harness was written by a newer version of koder. Run "npx @koder-spa/koder@latest".')
  }
  const skills = isObject(value.skills) ? value.skills : {}
  const files = isObject(value.files) ? value.files : {}
  const packageManager = PACKAGE_MANAGERS.find((manager) => manager === value.packageManager)
  const mcp = strings(value.mcp)
  return {
    koder: String(value.koder ?? ''),
    preset: String(value.preset ?? ''),
    agents: strings(value.agents),
    ...(packageManager ? { packageManager } : {}),
    skills: {
      names: strings(skills.names),
      agents: strings(skills.agents),
      ...(Array.isArray(skills.chosen) ? { chosen: strings(skills.chosen) } : {}),
    },
    ...(mcp.length > 0 ? { mcp } : {}),
    files: Object.fromEntries(Object.entries(files).filter((entry): entry is [string, string] => typeof entry[1] === 'string')),
  }
}

/** A recorded framework wins over detection, because `--framework` can correct it. */
export function manifestPreset(project: Project, manifest: Manifest | null): Preset {
  const recorded = manifest ? findPreset(manifest.preset) : undefined
  return recorded && recorded.id !== 'generic' ? recorded : detectPreset(project)
}

/** `koder skills` alone also writes a manifest, but without any harness file. */
export function hasHarness(manifest: Manifest | null): manifest is Manifest {
  return manifest !== null && Object.keys(manifest.files).length > 0
}

export function formatManifest(manifest: Manifest): string {
  const files = Object.fromEntries(Object.entries(manifest.files).sort(([a], [b]) => (a < b ? -1 : 1)))
  return `${JSON.stringify({ schema: SCHEMA, ...manifest, files }, null, 2)}\n`
}
