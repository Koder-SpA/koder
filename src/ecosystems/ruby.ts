import type { Project } from '../lib/project.js'
import { makeTasks, task } from './task.js'
import type { Ecosystem, Task, TaskKind } from './types.js'

/** Gems declared in the Gemfile, without evaluating it. */
export function readGems(project: Project): Set<string> {
  const text = project.read('Gemfile') ?? project.read('gems.rb') ?? ''
  return new Set([...text.matchAll(/^\s*gem[\s(]+["']([^"']+)["']/gm)].map((match) => match[1]!))
}

function tasks(project: Project): Task[] {
  const gems = readGems(project)
  const uses = (pattern: RegExp): boolean => [...gems].some((gem) => pattern.test(gem))
  const run = (kind: TaskKind, ...command: string[]): Task[] => [task(kind, ['bundle', 'exec', ...command])]

  const lint = uses(/^rubocop/) || project.exists('.rubocop.yml') ? run('lint', 'rubocop') : gems.has('standard') ? run('lint', 'standardrb') : []
  const typecheck = uses(/^sorbet/) ? run('typecheck', 'srb', 'tc') : gems.has('steep') ? run('typecheck', 'steep', 'check') : []
  const rakeTest = /TestTask|\btask[\s(]+:?["']?test\b/.test(project.read('Rakefile') ?? '')
  const test = uses(/^rspec/) || project.exists('.rspec') ? run('test', 'rspec') : rakeTest ? run('test', 'rake', 'test') : []
  const found = [...lint, ...typecheck, ...test]
  return [task('install', ['bundle', 'install']), ...found, ...makeTasks(project, found)]
}

export const ruby: Ecosystem = {
  id: 'ruby',
  name: 'Ruby',
  manifests: ['Gemfile', 'gems.rb'],
  tasks,
  expects: () => ({
    test: { message: 'koder found no test runner, so an agent cannot prove that a change works.', fix: 'Add Minitest with a Rake test task, or RSpec.' },
    lint: { message: 'koder found no linter.', fix: 'Add a linter such as RuboCop to the Gemfile.' },
  }),
  testName: 'test command',
  note: () => 'Add gems with Bundler, and commit `Gemfile.lock` with them.',
  envFiles: ['.env'],
}
