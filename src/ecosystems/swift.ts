import type { Project } from '../lib/project.js'
import { makeTasks, task } from './task.js'
import type { Ecosystem, Task } from './types.js'

export type Xcode = {
  /** The option that names the workspace, which `xcodebuild` never chooses on its own. */
  container: string[]
  scheme: string
  ios: boolean
  swift: boolean
  unitTests: boolean
}

const stem = (name: string): string => name.replace(/\/$/, '').replace(/\.\w+$/, '')

/** The Xcode project at the root, or null. koder reads its files and never runs Xcode to inspect it. */
export function readXcode(project: Project): Xcode | null {
  const names = project.list('.')
  const folder = names.find((name) => name.endsWith('.xcodeproj/'))
  if (!folder) return null
  const workspace = names.find((name) => name.endsWith('.xcworkspace/'))
  const settings = project.read(`${folder}project.pbxproj`) ?? ''
  const shared = [folder, ...(workspace ? [workspace] : [])].flatMap((parent) => project.list(`${parent}xcshareddata/xcschemes`)).filter((name) => name.endsWith('.xcscheme')).map(stem)
  return {
    container: workspace ? ['-workspace', workspace.slice(0, -1)] : [],
    // Without a shared scheme, Xcode creates one with the name of the target, which is the one of the project by default.
    scheme: shared.includes(stem(folder)) ? stem(folder) : (shared[0] ?? stem(folder)),
    ios: /IPHONEOS_DEPLOYMENT_TARGET|SDKROOT = iphoneos/.test(settings),
    swift: settings.includes('SWIFT_VERSION'),
    unitTests: settings.includes('com.apple.product-type.bundle.unit-test'),
  }
}

/** Only a project with a configuration file has agreed on a style. */
function lint(project: Project): Task[] {
  if (project.exists('.swiftlint.yml')) return [task('lint', ['swiftlint', 'lint', '--strict'])]
  // This one is part of the Swift toolchain.
  if (project.exists('.swift-format')) return [task('lint', ['swift', 'format', 'lint', '--strict', '--recursive', '.'])]
  return []
}

function xcodeTasks(project: Project, { container, scheme, ios, unitTests }: Xcode): Task[] {
  const run = (action: string, destination: string): string[] => ['xcodebuild', action, ...container, '-scheme', scheme, '-destination', destination]
  const found = [...lint(project), ...(unitTests ? [task('test', run('test', ios ? 'platform=iOS Simulator,name=iPhone 17' : 'platform=macOS'))] : [])]
  return [...found, ...makeTasks(project, found), task('build', run('build', ios ? 'generic/platform=iOS Simulator' : 'platform=macOS'))]
}

function packageTasks(project: Project): Task[] {
  const hasTests = project.exists('Tests') || (project.read('Package.swift') ?? '').includes('.testTarget(')
  const found = [...lint(project), ...(hasTests ? [task('test', ['swift', 'test'])] : [])]
  return [task('install', ['swift', 'package', 'resolve']), ...found, ...makeTasks(project, found), task('build', ['swift', 'build'])]
}

export const swift: Ecosystem = {
  id: 'swift',
  name: 'Swift',
  manifests: ['Package.swift', '*.xcodeproj', '*.xcworkspace'],
  tasks: (project) => {
    const xcode = readXcode(project)
    if (xcode) return xcodeTasks(project, xcode)
    return project.exists('Package.swift') ? packageTasks(project) : makeTasks(project, [])
  },
  // The compiler checks the types. swift-format is optional, so koder only uses it where the team configured it.
  expects: (project) =>
    // A workspace alone does not say where its projects are.
    readXcode(project) || project.exists('Package.swift')
      ? { test: { message: 'There are no unit tests, so an agent cannot prove that a change works.', fix: 'Add a test target with Swift Testing or XCTest.' } }
      : {},
  testName: 'test target',
  note: (project) =>
    readXcode(project)?.ios
      ? 'If that simulator does not exist here, use one from `xcrun simctl list devices available`.'
      : 'Commit `Package.resolved` in an app, so that everyone builds with the same dependencies.',
  envFiles: [],
}
