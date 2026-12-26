import { catalogServers } from '../mcp/catalog.js'
import { NODE_SKILLS } from './skill-sources.js'
import type { Preset } from './types.js'

/**
 * Values of `--ai-config` for the chosen agents. The CLI writes the same text once per agent:
 * AGENTS.md for Codex and Cursor, CLAUDE.md for Claude Code and GEMINI.md for Gemini CLI.
 * koder makes the last two load AGENTS.md, so they only get their own copy when there is no AGENTS.md.
 */
function aiConfig(agents: string[]): string[] {
  const pick = (values: Record<string, string>): string[] => agents.flatMap((id) => values[id] ?? [])
  const shared = pick({ codex: 'open-ai-codex', cursor: 'cursor' })
  if (shared.length) return shared
  const own = pick({ 'claude-code': 'claude-code', 'gemini-cli': 'gemini-cli' })
  return own.length ? own : ['none']
}

export const angular: Preset = {
  id: 'angular',
  name: 'Angular',
  detect: (project) => project.dependencies.has('@angular/core') || project.exists('angular.json'),
  frontend: true,
  rules: ['testing', 'angular'],
  // No version, as in the official setup: npx runs the CLI that the project already has installed.
  mcp: catalogServers('angular-cli'),
  skills: [
    {
      source: 'angular/skills',
      names: ['angular-developer'],
      pattern: /^(angular|ng)(-|$)/,
    },
    ...NODE_SKILLS,
  ],
  // `tsc` does not check templates. The compiler of Angular does.
  typecheck: 'ngc -p tsconfig.app.json --noEmit && ngc -p tsconfig.spec.json --noEmit',
  typecheckNeeds: {
    met: (project) => project.exists('tsconfig.app.json') && project.exists('tsconfig.spec.json'),
    fix: 'Add a "typecheck" script that runs "ngc --noEmit -p" with the tsconfig of each project.',
  },
  generator: ({ name, cwd, packageManager, skipInstall, agents }) => ({
    command: 'npx',
    args: [
      '--yes',
      '@angular/cli@latest',
      'new',
      name,
      '--defaults',
      '--no-interactive',
      '--package-manager',
      packageManager,
      '--ai-config',
      ...aiConfig(agents),
      ...(skipInstall ? ['--skip-install'] : []),
    ],
    cwd,
  }),
}
