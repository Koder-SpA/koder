import { catalogServers } from '../mcp/catalog.js'
import { launch } from './launch.js'
import { NODE_SKILLS } from './skill-sources.js'
import type { Preset } from './types.js'

export const astro: Preset = {
  id: 'astro',
  name: 'Astro',
  detect: (project) => project.dependencies.has('astro') || ['js', 'mjs', 'ts', 'mts'].some((ext) => project.exists(`astro.config.${ext}`)),
  frontend: true,
  rules: ['testing', 'astro'],
  mcp: catalogServers('astro-docs'),
  // Astro has not published skills for apps yet: withastro/skills is empty.
  skills: NODE_SKILLS,
  typecheck: 'astro check',
  typecheckNeeds: {
    met: ({ dependencies }) => dependencies.has('@astrojs/check'),
    fix: 'Install @astrojs/check as a development dependency and add "typecheck": "astro check" to package.json.',
  },
  generator: ({ name, cwd, packageManager, skipInstall }) => {
    const { command, args } = launch(packageManager, 'create-astro')
    return {
      command,
      // It would create a repository even inside another one.
      args: [...args, name, '--template', 'basics', skipInstall ? '--no-install' : '--install', '--no-git', '--skip-houston', '--yes'],
      cwd,
    }
  },
}
