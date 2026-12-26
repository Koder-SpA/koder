import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { koderVersion } from '../lib/package-info.js'
import { checkWritable, safePath } from '../lib/paths.js'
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
  next: Pick<Manifest, 'preset' | 'agents' | 'packageManager' | 'mcp'> & { chosen?: string[] },
  resolutions: Map<string, Resolution>,
): { written: string[]; backups: string[]; manifest: Manifest } {
  const written: string[] = []
  const backups: string[] = []
  const files = { ...previous?.files }
  const overwrites = ({ action, path }: Change): boolean => action === 'conflict' && resolutions.get(path) === 'overwrite'
  const writes = (change: Change): boolean => overwrites(change) || ['create', 'update', 'merge'].includes(change.action)
  const backupOf = ({ path, before }: Change): string => `.koder/backup/${path}.${hash(before ?? '')}`
  checkWritable(project.root, [MANIFEST_PATH, ...plan.filter(writes).map(({ path }) => path), ...plan.filter(overwrites).map(backupOf)])

  for (const change of plan) {
    if (overwrites(change) && change.before !== null) {
      const backup = backupOf(change)
      write(project.root, backup, change.before)
      backups.push(backup)
    }
    if (writes(change)) {
      write(project.root, change.path, change.after)
      written.push(change.path)
    }
    // Recording a kept conflict means "the user has seen this version", so it is not asked again.
    if (change.official) files[change.path] = change.official
  }

  const mcp = [...new Set([...(previous?.mcp ?? []), ...(next.mcp ?? [])])].sort()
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
    ...(mcp.length > 0 ? { mcp } : {}),
    files,
  }
  saveManifest(project, manifest)
  return { written, backups, manifest }
}

/** Writes additions to files of the user, for a command that does not install the harness. */
export function applyAdditions(project: Project, plan: Change[]): string[] {
  const pending = plan.filter(({ action }) => action === 'create' || action === 'merge')
  checkWritable(project.root, pending.map(({ path }) => path))
  for (const { path, after } of pending) write(project.root, path, after)
  return pending.map(({ path }) => path)
}

export function saveManifest(project: Project, manifest: Manifest): void {
  const text = formatManifest(manifest)
  if (project.read(MANIFEST_PATH) !== text) write(project.root, MANIFEST_PATH, text)
}
