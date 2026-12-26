import { readProjects } from '../ecosystems/dotnet.js'
import { catalogServers } from '../mcp/catalog.js'
import { applicationId, typeName } from './mobile.js'
import type { Preset } from './types.js'

const QUIET = { DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1' }

export const dotnetMaui: Preset = {
  id: 'dotnet-maui',
  name: '.NET MAUI',
  // Only a project with one of these in the root is worth a search in its folders.
  detect: (project) =>
    project.list('.').some((name) => /\.(?:slnx?|csproj)$/.test(name)) && readProjects(project).some((text) => /<UseMaui>\s*true/i.test(text)),
  ecosystem: 'dotnet',
  frontend: true,
  signs: ['android', 'ios'],
  rules: ['testing', 'dotnet-maui'],
  // The public documentation server of Microsoft. It needs no account.
  mcp: catalogServers('microsoft-learn'),
  skills: [
    {
      source: 'dotnet/skills',
      names: [
        'dotnet-maui-doctor',
        'maui-app-lifecycle',
        'maui-collectionview',
        'maui-data-binding',
        'maui-dependency-injection',
        'maui-safe-area',
        'maui-shell-navigation',
        'maui-theming',
      ],
      pattern: /^(dotnet|maui)(-|$)/,
    },
  ],
  requires: [
    { name: '.NET SDK', version: ['dotnet', '--version'], matches: /^\d+\.\d+\.\d+/m, install: 'https://dotnet.microsoft.com/download' },
    // `maui` in macOS and Windows, and `maui-android` in Linux.
    { name: '.NET MAUI workload', version: ['dotnet', 'workload', 'list'], matches: /^maui/m, install: 'https://learn.microsoft.com/dotnet/maui/get-started/installation' },
  ],
  generator: ({ name, cwd, skipInstall }) => ({
    command: 'dotnet',
    args: ['new', 'maui', '--name', typeName(name), '--output', name, '--applicationId', applicationId(name), ...(skipInstall ? ['--no-restore'] : [])],
    cwd,
    env: QUIET,
  }),
}
