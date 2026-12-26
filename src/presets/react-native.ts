import { applicationId, typeName } from './mobile.js'
import { NODE_SKILLS } from './skill-sources.js'
import type { Preset } from './types.js'

export const reactNative: Preset = {
  id: 'react-native',
  name: 'React Native',
  // A package of a monorepo can depend on it without being an app. An app has native projects or its bundler.
  detect: (project) =>
    project.dependencies.has('react-native') &&
    !project.dependencies.has('expo') &&
    ['android', 'ios', 'metro.config.js', 'react-native.config.js'].some((path) => project.exists(path)),
  frontend: true,
  signs: ['android', 'ios'],
  rules: ['testing', 'react-native'],
  mcp: [],
  // The two that the community publishes are migrations, and `npx skills` cannot read their repository.
  skills: NODE_SKILLS,
  packageManagers: ['npm', 'yarn', 'bun'],
  generator: ({ name, cwd, packageManager, skipInstall }) => ({
    command: 'npx',
    args: [
      '--yes',
      '@react-native-community/cli@latest',
      'init',
      // The name becomes a class, so it cannot have dashes.
      typeName(name),
      '--directory',
      name,
      '--title',
      name,
      '--package-name',
      applicationId(name),
      '--pm',
      packageManager,
      '--skip-git-init',
      ...(skipInstall ? ['--skip-install'] : []),
    ],
    cwd,
  }),
}
