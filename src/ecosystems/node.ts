import { checkScript, runScript, type CheckKind, type Project } from '../lib/project.js'
import type { Ecosystem, Expected, Task, TaskKind } from './types.js'

/** True when a text tells how to run a script, with any package manager. */
export function mentionsScript(text: string, script: string): boolean {
  const name = script.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`\\b(?:npm|pnpm|yarn|bun|npx|turbo|nx)(?: run)?(?: -[\\w-]+)* ${name}(?![\\w:-])|\`${name}\``).test(text)
}

function tasks({ scripts, packageManager }: Project): Task[] {
  const script = (kind: TaskKind, name: string | null | undefined): Task[] =>
    name && scripts[name] ? [{ kind, command: runScript(packageManager, name).split(' '), mentionedIn: (text) => mentionsScript(text, name) }] : []
  const install = [packageManager, 'install']
  return [
    { kind: 'install', command: install, mentionedIn: (text) => text.includes(install.join(' ')) },
    ...script('dev', ['dev', 'start:dev', 'start'].find((name) => scripts[name])),
    ...(['lint', 'typecheck', 'test'] as const).flatMap((kind) => script(kind, checkScript(scripts, kind))),
    ...script('e2e', 'test:e2e'),
    ...script('build', 'build'),
  ]
}

export const node: Ecosystem = {
  id: 'node',
  name: 'Node.js',
  manifests: ['package.json'],
  tasks,
  expects: (project, preset) => {
    const expected: Partial<Record<CheckKind, Expected>> = {
      test: {
        message: 'There is no "test" script, so an agent cannot prove that a change works.',
        fix: 'Add a test runner such as Vitest and a "test" script that runs once and exits.',
      },
      lint: { message: 'There is no "lint" script.', fix: 'Add the linter of the framework and a "lint" script.' },
    }
    if (project.dependencies.has('typescript')) {
      expected.typecheck = {
        message: 'There is no "typecheck" script, so type errors show up only in the build.',
        fix:
          preset.typecheckNeeds && !preset.typecheckNeeds.met(project)
            ? preset.typecheckNeeds.fix
            : `Add "typecheck": "${preset.typecheck ?? 'tsc --noEmit'}" to package.json.`,
      }
    }
    return expected
  },
  testName: '`test` script',
  note: ({ packageManager }) => `Use ${packageManager} only, and do not add another lockfile.`,
  envFiles: ['.env', '.env.local'],
}
