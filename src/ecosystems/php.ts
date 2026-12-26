import { isObject, parseJsonc } from '../lib/json.js'
import type { Project } from '../lib/project.js'
import { makeTasks, task } from './task.js'
import type { Ecosystem, Task } from './types.js'

export function readComposer(project: Project): { dependencies: Set<string>; scripts: Set<string> } {
  const { value } = parseJsonc(project.read('composer.json') ?? '{}')
  const composer = isObject(value) ? value : {}
  const keys = (item: unknown): string[] => (isObject(item) ? Object.keys(item) : [])
  return { dependencies: new Set([...keys(composer.require), ...keys(composer['require-dev'])]), scripts: new Set(keys(composer.scripts)) }
}

function tasks(project: Project): Task[] {
  const { dependencies, scripts } = readComposer(project)
  const script = (...names: string[]): string[] | undefined => {
    const name = names.find((item) => scripts.has(item))
    return name ? ['composer', name] : undefined
  }
  const tool = (name: string, ...command: string[]): string[] | undefined => (dependencies.has(name) ? [`vendor/bin/${command[0]}`, ...command.slice(1)] : undefined)

  const lint =
    script('lint', 'cs') ??
    tool('laravel/pint', 'pint', '--test') ??
    tool('friendsofphp/php-cs-fixer', 'php-cs-fixer', 'check') ??
    tool('squizlabs/php_codesniffer', 'phpcs')
  const typecheck =
    script('typecheck', 'phpstan', 'analyse', 'analyze') ??
    tool('phpstan/phpstan', 'phpstan', 'analyse') ??
    tool('larastan/larastan', 'phpstan', 'analyse') ??
    tool('vimeo/psalm', 'psalm')
  const test = script('test', 'tests') ?? tool('pestphp/pest', 'pest') ?? tool('phpunit/phpunit', 'phpunit')
  const found = [...(lint ? [task('lint', lint)] : []), ...(typecheck ? [task('typecheck', typecheck)] : []), ...(test ? [task('test', test)] : [])]
  return [task('install', ['composer', 'install']), ...found, ...makeTasks(project, found)]
}

export const php: Ecosystem = {
  id: 'php',
  name: 'PHP',
  manifests: ['composer.json'],
  tasks,
  // Static analysis is common in PHP but not universal, so it is documented when present and never demanded.
  expects: () => ({
    test: { message: 'koder found no test runner, so an agent cannot prove that a change works.', fix: 'Add PHPUnit or Pest with Composer, and a "test" script.' },
    lint: { message: 'koder found no code style tool.', fix: 'Add one with Composer, such as Laravel Pint or PHP CS Fixer.' },
  }),
  testName: 'test command',
  note: () => 'Add packages with Composer, and commit `composer.lock` with them.',
  envFiles: ['.env'],
}
