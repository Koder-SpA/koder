import { NODE_SKILLS } from './skill-sources.js'
import type { Preset } from './types.js'

export const nestjs: Preset = {
  id: 'nestjs',
  name: 'NestJS',
  detect: (project) => project.dependencies.has('@nestjs/core') || project.exists('nest-cli.json'),
  frontend: false,
  rules: ['testing', 'modules'],
  mcp: [],
  skills: [
    {
      source: 'nestjs/agent-skills',
      names: ['nestjs', 'nestjs-feature', 'nestjs-data', 'nestjs-auth', 'nestjs-production', 'nestjs-testing'],
      pattern: /^(nest|nestjs)(-|$)/,
    },
    ...NODE_SKILLS,
  ],
  typecheck: 'tsc --noEmit',
  generator: ({ name, cwd, packageManager, skipInstall }) => ({
    command: 'npx',
    args: [
      '--yes',
      '@nestjs/cli@latest',
      'new',
      name,
      '--package-manager',
      packageManager,
      // Observability sends data to a hosted service, so it stays a decision of the team.
      '--no-observe',
      // koder installs the same skills with `npx skills`, for every chosen agent.
      '--skip-skills',
      ...(skipInstall ? ['--skip-install'] : []),
      '--no-interactive',
    ],
    cwd,
  }),
}
