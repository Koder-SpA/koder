import { findFiles, type Project } from '../lib/project.js'
import { makeTasks, task } from './task.js'
import type { Ecosystem, Task } from './types.js'

/** The project files as text, also the ones in the folders of a solution. */
export const readProjects = (project: Project): string[] => findFiles(project, /\.(?:cs|fs|vb)proj$/).map((file) => project.read(file) ?? '')

const TESTS = /Microsoft\.NET\.Test\.Sdk|MSTest|xunit|NUnit|TUnit|<IsTestProject>\s*true/i

function tasks(project: Project): Task[] {
  // Without a test project, `dotnet test` runs nothing and still succeeds.
  const hasTests = readProjects(project).some((text) => TESTS.test(text))
  const found = [task('lint', ['dotnet', 'format', '--verify-no-changes']), ...(hasTests ? [task('test', ['dotnet', 'test'])] : [])]
  return [task('install', ['dotnet', 'restore']), ...found, ...makeTasks(project, found), task('build', ['dotnet', 'build'])]
}

export const dotnet: Ecosystem = {
  id: 'dotnet',
  name: '.NET',
  manifests: ['*.csproj', '*.slnx', '*.sln', '*.fsproj'],
  tasks,
  // The compiler checks the types, and `dotnet format` is part of the SDK.
  expects: () => ({
    test: { message: 'There is no test project, so an agent cannot prove that a change works.', fix: 'Add one with "dotnet new xunit" or "dotnet new mstest", and reference it from the solution.' },
  }),
  testName: 'test project',
  note: () => 'Fix the format with `dotnet format`, and add packages with `dotnet add package`.',
  envFiles: [],
}
