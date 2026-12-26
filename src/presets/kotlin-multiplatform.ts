import { buildCommand } from '../ecosystems/java.js'
import { isAndroid, isMultiplatform } from '../ecosystems/kotlin.js'
import { catalogServers } from '../mcp/catalog.js'
import type { Preset } from './types.js'

export const kotlinMultiplatform: Preset = {
  id: 'kotlin-multiplatform',
  name: 'Kotlin Multiplatform',
  detect: isMultiplatform,
  ecosystem: 'kotlin',
  tasks: (project) => {
    const gradle = buildCommand(project)
    // `build` would also compile the release version of every target.
    return { test: [gradle, 'allTests'], ...(isAndroid(project) ? { lint: [gradle, 'lint'], build: [gradle, 'assembleDebug'] } : {}) }
  },
  frontend: true,
  signs: ['android', 'ios'],
  rules: ['testing', 'kotlin-multiplatform'],
  mcp: catalogServers('kotlinlang', 'klibs'),
  skills: [
    {
      source: 'Kotlin/kotlin-agent-skills',
      // The others are migrations, which are a decision of the team, or are not about apps.
      names: ['kotlin-tooling-native-build-performance'],
      pattern: /^(kotlin|kmp|compose|android)(-|$)/,
    },
  ],
  generator: null,
  manual:
    'The official wizard works only in the browser or in the IDE. Create the project in https://kmp.jetbrains.com, or with the Kotlin Multiplatform plugin of IntelliJ IDEA and Android Studio.',
}
