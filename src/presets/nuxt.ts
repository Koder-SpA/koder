import { catalogServers } from '../mcp/catalog.js'
import { NODE_SKILLS, NUXT_UI } from './skill-sources.js'
import type { Preset } from './types.js'

export const nuxt: Preset = {
  id: 'nuxt',
  name: 'Nuxt',
  detect: (project) => project.dependencies.has('nuxt') || ['js', 'mjs', 'ts', 'mts'].some((ext) => project.exists(`nuxt.config.${ext}`)),
  frontend: true,
  rules: ['testing', 'vue'],
  mcp: catalogServers('nuxt'),
  // Nuxt publishes no skills for apps.
  skills: [NUXT_UI, ...NODE_SKILLS],
  typecheck: 'nuxt typecheck',
  typecheckNeeds: {
    met: ({ dependencies }) => dependencies.has('vue-tsc') || dependencies.has('golar'),
    fix: 'Install vue-tsc as a development dependency and add "typecheck": "nuxt typecheck" to package.json.',
  },
  generator: ({ name, cwd, packageManager, skipInstall }) => ({
    command: 'npx',
    args: [
      '--yes',
      'create-nuxt@latest',
      name,
      '--template',
      'minimal',
      '--packageManager',
      packageManager,
      '--no-modules',
      // It would create a repository even inside another one.
      '--no-gitInit',
      ...(skipInstall ? ['--no-install'] : []),
    ],
    cwd,
  }),
}
