import type { Project } from '../lib/project.js'
import { makeTasks, task } from './task.js'
import type { Ecosystem, Task } from './types.js'

export const GRADLE = ['build.gradle', 'build.gradle.kts', 'settings.gradle', 'settings.gradle.kts']

/** The build files at the root, as text. koder never runs the build to inspect it. */
export function readBuild(project: Project): { tool: 'maven' | 'gradle'; text: string } {
  const pom = project.read('pom.xml')
  if (pom !== null) return { tool: 'maven', text: pom }
  return { tool: 'gradle', text: GRADLE.map((file) => project.read(file) ?? '').join('\n') }
}

/** The wrapper pins the version of the build tool, so it wins over a global one. */
export function buildCommand(project: Project): string {
  if (readBuild(project).tool === 'maven') return project.exists('mvnw') ? './mvnw' : 'mvn'
  return project.exists('gradlew') ? './gradlew' : 'gradle'
}

function tasks(project: Project): Task[] {
  const { tool, text } = readBuild(project)
  const command = buildCommand(project)
  const maven = tool === 'maven'
  const lint = /spotless/.test(text) ? [maven ? 'spotless:check' : 'spotlessCheck'] : /checkstyle/.test(text) ? (maven ? ['checkstyle:check'] : ['checkstyleMain', 'checkstyleTest']) : null
  const found = [...(lint ? [task('lint', [command, ...lint])] : []), task('test', [command, 'test'])]
  return [...found, ...makeTasks(project, found), task('build', [command, maven ? 'package' : 'build'])]
}

export const java: Ecosystem = {
  id: 'java',
  name: 'Java',
  manifests: ['pom.xml', ...GRADLE],
  tasks,
  // The compiler checks the types, and there is no linter that most projects share.
  expects: () => ({}),
  testName: 'test command',
  note: (project) => `Use \`${buildCommand(project)}\` only. It also downloads the dependencies, so there is no install step.`,
  envFiles: [],
}
