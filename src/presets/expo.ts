import { launch } from './launch.js'
import { NODE_SKILLS } from './skill-sources.js'
import type { Preset } from './types.js'

export const expo: Preset = {
  id: 'expo',
  name: 'Expo (React Native)',
  detect: (project) => project.dependencies.has('expo'),
  frontend: true,
  signs: ['android', 'ios'],
  rules: ['testing', 'native'],
  // The official MCP server needs an Expo account, so adding it stays a decision of the team.
  mcp: [],
  skills: [
    {
      source: 'expo/skills',
      // The skills about EAS are left out on purpose: they use a hosted service.
      names: ['expo-overview', 'expo-router', 'expo-native-ui', 'expo-ui', 'expo-animation', 'expo-data-fetching', 'expo-upgrade'],
      pattern: /^(expo|eas|(vercel-)?react)(-|$)/,
    },
    ...NODE_SKILLS,
  ],
  // The first command writes expo-env.d.ts, which Git ignores. Without it, a fresh clone has type errors.
  typecheck: 'expo customize tsconfig.json && tsc --noEmit',
  generator: ({ name, cwd, packageManager, skipInstall }) => {
    const { command, args } = launch(packageManager, 'create-expo-app')
    return {
      command,
      args: [...args, name, '--template', 'default', ...(skipInstall ? ['--no-install'] : []), '--yes'],
      cwd,
      env: { EXPO_NO_TELEMETRY: '1' },
    }
  },
}
