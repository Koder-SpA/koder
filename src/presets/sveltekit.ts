import { catalogServers } from '../mcp/catalog.js'
import { NODE_SKILLS } from './skill-sources.js'
import type { Preset } from './types.js'

export const sveltekit: Preset = {
  id: 'sveltekit',
  name: 'SvelteKit',
  // svelte.config.js is not enough: Svelte apps without SvelteKit have it too.
  detect: (project) => project.dependencies.has('@sveltejs/kit'),
  frontend: true,
  rules: ['testing', 'svelte'],
  mcp: catalogServers('svelte'),
  skills: [
    {
      source: 'sveltejs/ai-tools',
      names: ['svelte-code-writer', 'svelte-core-bestpractices'],
      pattern: /^(svelte|sveltekit)(-|$)/,
    },
    ...NODE_SKILLS,
  ],
  typecheck: 'svelte-kit sync && svelte-check --tsconfig ./tsconfig.json',
  typecheckNeeds: {
    met: ({ dependencies }) => dependencies.has('svelte-check'),
    fix: 'Install svelte-check as a development dependency and add "check": "svelte-kit sync && svelte-check" to package.json.',
  },
  generator: ({ name, cwd, packageManager, skipInstall }) => ({
    command: 'npx',
    args: [
      '--yes',
      'sv@latest',
      'create',
      name,
      '--template',
      'minimal',
      '--types',
      'ts',
      // Prettier is left out: its lint script would also reject the Markdown of skills and agents.
      '--add',
      'eslint',
      // Component tests need a browser, so they stay a decision of the team.
      'vitest=usages:unit',
      ...(skipInstall ? ['--no-install', '--package-manager'] : ['--install']),
      packageManager,
    ],
    cwd,
  }),
}
