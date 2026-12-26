import { readGitignore, type IgnoredBy } from '../lib/gitignore.js'
import type { Project } from '../lib/project.js'
import type { Change } from './plan.js'

export type IgnoredHarness = IgnoredBy & { paths: string[] }

/** Harness files that Git ignores, by the line that ignores them. Laravel, for example, ignores `/.codex`. */
export function ignoredHarness(project: Project, plan: Change[]): IgnoredHarness[] {
  const ignoredBy = readGitignore(project.root)
  const found = new Map<string, IgnoredHarness>()
  for (const { path } of plan) {
    const match = ignoredBy(path)
    if (!match) continue
    const key = `${match.file}\n${match.pattern}`
    const entry = found.get(key) ?? { ...match, paths: [] }
    entry.paths.push(path)
    found.set(key, entry)
  }
  return [...found.values()]
}

/** What is lost and how to fix it. The .gitignore belongs to the user, so koder only explains. */
export function explainIgnored({ pattern, file, paths }: IgnoredHarness): { message: string; fix: string } {
  const folders = [...new Set(paths.map((path) => (path.includes('/') ? `${path.split('/')[0]}/` : path)))].join(', ')
  const count = `${paths.length} harness file${paths.length === 1 ? '' : 's'}`
  return {
    message: `The line "${pattern}" in ${file} makes Git ignore ${count} in ${folders}, so your team does not get them.`,
    fix: `Remove that line from ${file} if the team should share them.`,
  }
}
