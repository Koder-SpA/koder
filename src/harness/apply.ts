import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { koderVersion } from '../lib/package-info.js'
import { safePath } from '../lib/paths.js'
import type { Project } from '../lib/project.js'
import { hash } from '../lib/text.js'
import { formatManifest, MANIFEST_PATH, type Manifest } from './manifest.js'
import type { Change } from './plan.js'

export type Resolution = 'keep' | 'overwrite'

function write(root: string, path: string, content: string): void {
  const target = safePath(root, path)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, content)
}

/** Writes a plan. Returns the paths that changed, without the manifest. */
export function applyPlan(
  project: Project,
  plan: Change[],
  previous: Manifest | null,
  next: Pick<Manifest, 'preset' | 'agents' | 'packageManager'> & { chosen?: string[] },
  resolutions: Map<string, Resolution>,
): { written: string[]; backups: string[]; manifest: Manifest } {
  const written: string[] = []
  const backups: string[] = []
  const files = { ...previous?.files }

  for (const change of plan) {
    const overwrite = change.action === 'conflict' && resolutions.get(change.path) === 'overwrite'
    if (overwrite && change.before !== null) {
      const backup = `.koder/backup/${change.path}.${hash(change.before)}`
      write(project.root, backup, change.before)
      backups.push(backup)
    }
    if (overwrite || change.action === 'create' || change.action === 'update' || change.action === 'merge') {
      write(project.root, change.path, change.after)
      written.push(change.path)
    }
    // Recording a kept conflict means "the user has seen this version", so it is not asked again.
    if (change.official) files[change.path] = change.official
  }

  const manifest: Manifest = {
    koder: koderVersion(),
    preset: next.preset,
    agents: next.agents,
    ...(next.packageManager ? { packageManager: next.packageManager } : {}),
    skills: {
      names: previous?.skills.names ?? [],
      agents: previous?.skills.agents ?? [],
      ...(next.chosen ? { chosen: next.chosen } : {}),
    },
    files,
  }
  saveManifest(project, manifest)
  return { written, backups, manifest }
}

export function saveManifest(project: Project, manifest: Manifest): void {
  const text = formatManifest(manifest)
  if (project.read(MANIFEST_PATH) !== text) write(project.root, MANIFEST_PATH, text)
}
