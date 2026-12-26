import type { Project } from '../lib/project.js'
import { buildCommand, GRADLE, java, readBuild } from './java.js'
import { task } from './task.js'
import type { Ecosystem, Task } from './types.js'

/**
 * The Gradle files at the root and in its direct modules, with the version catalog. An Android or
 * multiplatform project declares its plugins there, and the root file often has only their aliases.
 */
export function readGradle(project: Project): string {
  if (!GRADLE.some((file) => project.exists(file))) return ''
  const modules = project.list('.').filter((name) => name.endsWith('/') && !name.startsWith('.'))
  const files = ['gradle/libs.versions.toml', ...modules.flatMap((folder) => GRADLE.slice(0, 2).map((file) => `${folder}${file}`))]
  return [readBuild(project).text, ...files.map((file) => project.read(file) ?? '')].join('\n')
}

export const isAndroid = (project: Project): boolean => /com\.android\.(?:application|library|tools\.build:gradle)/.test(readGradle(project))
export const isMultiplatform = (project: Project): boolean => /org\.jetbrains\.kotlin\.multiplatform|kotlin\(["']multiplatform["']\)/.test(readGradle(project))

function tasks(project: Project): Task[] {
  const found = java.tasks(project)
  if (found.some(({ kind }) => kind === 'lint')) return found
  const text = readGradle(project)
  const lint = /ktlint/.test(text) ? 'ktlintCheck' : /io\.gitlab\.arturbosch\.detekt|dev\.detekt/.test(text) ? 'detekt' : null
  return lint ? [task('lint', [buildCommand(project), lint]), ...found] : found
}

/** Kotlin with Gradle. Everything that is not about the language comes from Java. */
export const kotlin: Ecosystem = {
  ...java,
  id: 'kotlin',
  name: 'Kotlin',
  manifests: GRADLE,
  detect: (project) => isAndroid(project) || /org\.jetbrains\.kotlin|\bkotlin\(["']/.test(readGradle(project)),
  tasks,
}
