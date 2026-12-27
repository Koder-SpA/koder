import { explainIgnored, ignoredHarness } from '../../harness/ignored.js'
import { hasHarness, readManifest } from '../../harness/manifest.js'
import { buildPlan } from '../../harness/plan.js'
import { KoderError } from '../../lib/errors.js'
import { koderVersion } from '../../lib/package-info.js'
import { findPreset } from '../../presets/index.js'
import type { DoctorContext } from '../context.js'
import { finding, type Finding } from '../rules.js'

function isNewer(a: string, b: string): boolean {
  const parts = (version: string): number[] => version.split(/[.-]/).slice(0, 3).map((part) => Number.parseInt(part, 10) || 0)
  const [left, right] = [parts(a), parts(b)]
  const index = left.findIndex((part, position) => part !== right[position])
  return index >= 0 && left[index]! > (right[index] ?? 0)
}

/** Compares the project with what this version of koder would write today. */
export function checkHarness({ project, preset }: DoctorContext): Finding[] {
  try {
    const manifest = readManifest(project)
    if (!hasHarness(manifest)) {
      return [finding('harness/not-installed', null, 'This project does not use the koder harness.', 'Optional: run "npx @koder-spa/koder add --dry-run" to see what it would add.')]
    }
    if (isNewer(manifest.koder, koderVersion())) {
      return [finding('harness/customized', '.koder/harness.json', `The harness was written by koder ${manifest.koder}, which is newer than this one.`, 'Run "npx @koder-spa/koder@latest doctor" to compare it.')]
    }
    const plan = buildPlan(project, { preset: findPreset(manifest.preset) ?? preset, agents: manifest.agents, manifest })
    const ignored = ignoredHarness(project, plan).map((item) => {
      const { message, fix } = explainIgnored(item)
      return finding('gitignore/harness', item.file, message, fix)
    })
    const drift = plan.flatMap((change): Finding[] => {
      switch (change.action) {
        case 'create':
          return [finding('harness/missing', change.path, 'This harness file no longer exists.', 'Run "npx @koder-spa/koder add" to restore it.')]
        case 'update':
          return [finding('harness/outdated', change.path, 'koder has a newer version of this file, and nobody edited yours.', 'Run "npx @koder-spa/koder add" to update it.')]
        case 'conflict':
          return [finding('harness/diverged', change.path, 'Your team edited this file, and koder changed it too.', 'Run "npx @koder-spa/koder add" to choose which one to keep.')]
        case 'customized':
          return [finding('harness/customized', change.path, 'Your team edited this file. koder will keep your version.', 'Nothing to do.')]
        case 'merge':
          // Only files with an official hash are tracked. Removing an MCP server is a valid choice.
          return change.official ? [finding('harness/missing', change.path, 'The koder block was removed from this file.', 'Run "npx @koder-spa/koder add" to restore it.')] : []
        case 'unchanged':
          return []
      }
    })
    return [...ignored, ...drift]
  } catch (error) {
    if (!(error instanceof KoderError)) throw error
    return [finding('harness/broken', null, error.message, 'Fix the file, then run "npx @koder-spa/koder add".')]
  }
}
