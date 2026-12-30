import { catalogServers } from '../mcp/catalog.js'
import { NODE_SKILLS } from './skill-sources.js'
import type { Preset } from './types.js'

/**
 * Values of `--ai-config` for the chosen agents. koder needs the official rules in AGENTS.md, which every agent loads,
 * and only three values write them there. Each one also adds the MCP server to a file of its program, so the ones of
 * Codex and Cursor are only for who chose them. The one of VS Code adds it to `.vscode/`, a folder that Angular always creates.
 */
function aiConfig(agents: string[]): string[] {
  const values: Record<string, string> = { codex: 'open-ai-codex', cursor: 'cursor' }
  const chosen = agents.flatMap((id) => values[id] ?? [])
  return chosen.length ? chosen : ['vscode']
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
