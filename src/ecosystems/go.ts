import type { Project } from '../lib/project.js'
import { makeTasks, task } from './task.js'
import type { Ecosystem, Task } from './types.js'

function tasks(project: Project): Task[] {
  const golangci = ['yml', 'yaml', 'toml', 'json'].some((extension) => project.exists(`.golangci.${extension}`))
  // Testing, vetting and building are part of the language, so these commands always work.
  const found = [task('lint', golangci ? ['golangci-lint', 'run'] : ['go', 'vet', './...']), task('test', ['go', 'test', './...'])]
  return [
    task('install', ['go', 'mod', 'download']),
    ...(project.exists('main.go') ? [task('dev', ['go', 'run', '.'])] : []),
    ...found,
    ...makeTasks(project, found),
    task('build', ['go', 'build', './...']),
  ]
}

export const go: Ecosystem = {
  id: 'go',
  name: 'Go',
  manifests: ['go.mod'],
  tasks,
  expects: () => ({}),
  testName: 'test command',
  note: () => 'Format with `gofmt`, and run `go mod tidy` after changing imports.',
  envFiles: [],
}
