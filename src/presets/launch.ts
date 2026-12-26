import type { PackageManager } from '../lib/project.js'

/**
 * Runs a `create-*` package with the chosen package manager. Some generators have no option for it:
 * they install with whatever started them. Yarn 1 does not accept a version here and always uses the latest.
 */
export function launch(packageManager: PackageManager, generator: `create-${string}`): { command: string; args: string[] } {
  switch (packageManager) {
    case 'pnpm':
      return { command: 'pnpm', args: ['dlx', `${generator}@latest`] }
    case 'yarn':
      return { command: 'yarn', args: ['create', generator.replace('create-', '')] }
    case 'bun':
      return { command: 'bunx', args: [`${generator}@latest`] }
    case 'npm':
      return { command: 'npx', args: ['--yes', `${generator}@latest`] }
  }
}
