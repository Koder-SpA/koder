import { catalogServers } from '../mcp/catalog.js'
import { NODE_SKILLS, VERCEL_SKILLS } from './skill-sources.js'
import type { Preset } from './types.js'

export const nextjs: Preset = {
  id: 'nextjs',
  name: 'Next.js',
  detect: (project) =>
    project.dependencies.has('next') || ['js', 'mjs', 'ts', 'mts'].some((ext) => project.exists(`next.config.${ext}`)),
  frontend: true,
  rules: ['testing', 'components'],
  mcp: catalogServers('next-devtools'),
  skills: [
    {
      source: 'vercel/next.js',
      // The adoption skills are left out on purpose: they migrate an app, so the team should ask for them.
      names: ['next-dev-loop', 'next-performance', 'next-bundle-optimizer'],
      pattern: /^(next|nextjs|vercel-react|react)(-|$)/,
    },
    VERCEL_SKILLS,
    ...NODE_SKILLS,
  ],
  typecheck: 'next typegen && tsc --noEmit',
  generator: ({ name, cwd, packageManager, skipInstall }) => ({
    command: 'npx',
    args: [
      '--yes',
      'create-next-app@latest',
      name,
      '--ts',
      '--tailwind',
      '--eslint',
      '--app',
      '--src-dir',
      '--import-alias',
      '@/*',
      '--agents-md',
      '--no-agent-feedback',
      `--use-${packageManager}`,
      ...(skipInstall ? ['--skip-install'] : []),
      '--yes',
    ],
    cwd,
  }),
}
