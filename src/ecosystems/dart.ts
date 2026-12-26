import { parse } from 'yaml'
import { isObject } from '../lib/json.js'
import type { Project } from '../lib/project.js'
import { makeTasks, task } from './task.js'
import type { Ecosystem, Task } from './types.js'

export type Pubspec = {
  /** The app or package uses the Flutter SDK, so its tools replace the ones of Dart. */
  flutter: boolean
  /** The root of a pub workspace, whose code and tests live in its packages. */
  workspace: boolean
}

export function readPubspec(project: Project): Pubspec {
  let data: unknown
  try {
    data = parse(project.read('pubspec.yaml') ?? '')
  } catch {
    // The tools of the language report this better than koder.
  }
  const pubspec = isObject(data) ? data : {}
  const dependencies = isObject(pubspec.dependencies) ? pubspec.dependencies : {}
  return { flutter: isObject(dependencies.flutter) && dependencies.flutter.sdk === 'flutter', workspace: Array.isArray(pubspec.workspace) }
}

function tasks(project: Project): Task[] {
  // FVM pins the version of Flutter in this file, and its own copy is the one to run.
  const fvm = project.exists('.fvmrc') ? ['fvm'] : []
  const { flutter } = readPubspec(project)
  const tool = [...fvm, flutter ? 'flutter' : 'dart']
  const found = [task('lint', [...tool, 'analyze']), ...(project.exists('test') ? [task('test', [...tool, 'test'])] : [])]
  return [
    task('install', [...tool, 'pub', 'get']),
    ...(flutter && project.exists('lib/main.dart') ? [task('dev', [...tool, 'run'])] : []),
    ...found,
    ...makeTasks(project, found),
    ...(flutter && project.exists('integration_test') ? [task('e2e', [...tool, 'test', 'integration_test'])] : []),
  ]
}

export const dart: Ecosystem = {
  id: 'dart',
  name: 'Dart',
  manifests: ['pubspec.yaml'],
  tasks,
  // The analyzer is part of the SDK and also checks the types.
  expects: (project) =>
    readPubspec(project).workspace
      ? {}
      : { test: { message: 'There is no `test` folder, so an agent cannot prove that a change works.', fix: `Add a first test in \`test/\`, and run it with \`${readPubspec(project).flutter ? 'flutter' : 'dart'} test\`.` } },
  testName: 'test',
  note: () => 'Format with `dart format .`.',
  envFiles: [],
}
