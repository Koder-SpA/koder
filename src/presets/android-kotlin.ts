import { buildCommand } from '../ecosystems/java.js'
import { isAndroid } from '../ecosystems/kotlin.js'
import { catalogServers } from '../mcp/catalog.js'
import { applicationId } from './mobile.js'
import type { Preset } from './types.js'

export const androidKotlin: Preset = {
  id: 'android-kotlin',
  name: 'Android (Kotlin)',
  detect: isAndroid,
  ecosystem: 'kotlin',
  // `build` would also compile the release version, which needs the signing keys in some projects.
  tasks: (project) => ({ lint: [buildCommand(project), 'lint'], build: [buildCommand(project), 'assembleDebug'] }),
  frontend: true,
  signs: ['android'],
  rules: ['testing', 'android'],
  mcp: catalogServers('kotlinlang'),
  skills: [
    {
      source: 'android/skills',
      names: ['android-cli', 'testing-setup', 'navigation-3', 'adaptive', 'edge-to-edge', 'jetpack-compose-performance', 'android-permissions-security'],
      pattern: /^(android|jetpack|compose|edge-to-edge)(-|$)/,
    },
  ],
  requires: [
    {
      name: 'Android CLI',
      version: ['android', '--no-metrics', '--version'],
      // The old `android` tool of the SDK has no such option.
      matches: /^\d+\.\d+\.\d+/m,
      install: 'https://developer.android.com/tools/agents/android-cli/download',
    },
  ],
  generator: ({ name, cwd }) => ({
    command: 'android',
    args: ['--no-metrics', 'create', `--name=${name}`, `--application-id=${applicationId(name)}`, `--namespace=${applicationId(name)}`, `--output=${name}`, 'empty-activity'],
    cwd,
  }),
}
