import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { create } from '../../src/commands/new.js'
import { diagnose } from '../../src/doctor/index.js'
import { formatCommand, type Command } from '../../src/lib/exec.js'
import { readProject, type PackageManager } from '../../src/lib/project.js'
import { detectPreset, findPreset } from '../../src/presets/index.js'
import { applicationId, snakeName, typeName } from '../../src/presets/mobile.js'
import { inspect, rulesOf } from '../generate.js'
import { read, runAdd, snapshot, tempDir, tempProject } from '../helpers.js'

beforeEach(() => {
  vi.spyOn(process.stdout, 'write').mockReturnValue(true)
})

const pkg = (names: string[], scripts: Record<string, string> = {}): string =>
  JSON.stringify({ name: 'app', scripts, dependencies: Object.fromEntries(names.map((name) => [name, '*'])) })
const SCRIPTS = { start: 'react-native start', lint: 'eslint .', test: 'jest' }
const FLUTTER = 'name: app\ndependencies:\n  flutter:\n    sdk: flutter\n'
const MAUI = '<Project><PropertyGroup><UseMaui>true</UseMaui></PropertyGroup></Project>'
const CATALOG = '[plugins]\nandroidApplication = { id = "com.android.application" }\n'
const PBXPROJ = 'IPHONEOS_DEPLOYMENT_TARGET = 26.0; SWIFT_VERSION = 6.0; productType = "com.apple.product-type.bundle.unit-test";'
const KMP = `${CATALOG}kotlinMultiplatform = { id = "org.jetbrains.kotlin.multiplatform" }\n`

/** A healthy project of each framework, with the shape that its official template or wizard has. */
const EXAMPLES: Record<string, { files: Record<string, string>; commands: string[] }> = {
  'react-native': {
    files: { 'package.json': pkg(['react', 'react-native'], SCRIPTS), 'android/build.gradle': "classpath('com.android.tools.build:gradle')", 'ios/Podfile': '', 'metro.config.js': '', '.gitignore': '.env*\n' },
    commands: ['npm install', 'npm start', 'npm run lint', 'npm test'],
  },
  flutter: {
    files: { 'pubspec.yaml': FLUTTER, 'lib/main.dart': '', 'test/widget_test.dart': '', 'integration_test/app_test.dart': '', 'android/build.gradle.kts': '' },
    commands: ['flutter pub get', 'flutter run', 'flutter analyze', 'flutter test', 'flutter test integration_test'],
  },
  'ionic-capacitor': {
    files: { 'package.json': pkg(['@ionic/react', '@capacitor/core', 'react', 'react-dom', 'vite'], { dev: 'vite', lint: 'eslint', test: 'vitest run', build: 'vite build' }), 'capacitor.config.ts': '', '.gitignore': '.env*\n' },
    commands: ['npm install', 'npm run dev', 'npm run lint', 'npm test', 'npm run build'],
  },
  'kotlin-multiplatform': {
    files: { 'build.gradle.kts': 'plugins { alias(libs.plugins.kotlinMultiplatform) apply false }', 'gradle/libs.versions.toml': KMP, 'shared/build.gradle.kts': '', 'iosApp/iosApp.xcodeproj/project.pbxproj': '', gradlew: '' },
    commands: ['./gradlew lint', './gradlew allTests', './gradlew assembleDebug'],
  },
  'android-kotlin': {
    files: { 'settings.gradle.kts': 'include(":app")', 'build.gradle.kts': 'plugins { alias(libs.plugins.androidApplication) apply false }', 'gradle/libs.versions.toml': CATALOG, 'app/build.gradle.kts': '', gradlew: '' },
    commands: ['./gradlew lint', './gradlew test', './gradlew assembleDebug'],
  },
  'swift-ios': {
    files: { 'App.xcodeproj/project.pbxproj': PBXPROJ, 'App/ContentView.swift': '' },
    commands: ['xcodebuild test -scheme App -destination "platform=iOS Simulator,name=iPhone 17"', 'xcodebuild build -scheme App -destination "generic/platform=iOS Simulator"'],
  },
  'dotnet-maui': {
    files: { 'App.sln': '', 'src/App/App.csproj': MAUI, 'test/Tests/Tests.csproj': '<PackageReference Include="xunit" />' },
    commands: ['dotnet restore', 'dotnet format --verify-no-changes', 'dotnet test', 'dotnet build'],
  },
}

describe.each(Object.entries(EXAMPLES))('%s', (id, { files, commands }) => {
  it('is detected, with its real commands', () => {
    expect(inspect(files)).toEqual({ id, commands: commands.map((command) => command.replaceAll('"', '')) })
  })

  it('gets the harness once, and doctor has nothing to say about it', async () => {
    const root = tempProject(files)
    await runAdd(root, { agents: ['claude-code', 'codex'] })
    const agents = read(root, 'AGENTS.md')
    for (const command of commands) expect(agents).toContain(`\`${command}\``)
    expect(existsSync(join(root, 'DESIGN.md'))).toBe(true)
    expect(existsSync(join(root, `.claude/rules/${findPreset(id)!.rules[1]}.md`))).toBe(true)
    // The description of the project is for the team, and the skills need the network.
    expect(rulesOf(root).filter((rule) => !['instructions/placeholder', 'skills/none', 'skills/no-framework'].includes(rule))).toEqual([])
    const before = snapshot(root)
    await runAdd(root)
    expect(snapshot(root)).toEqual(before)
  })

  it('hears from doctor what is wrong, without the content of any file', () => {
    const root = tempProject({
      ...files,
      'AGENTS.md': '# App\n',
      '.gitignore': '',
      'keys/upload.jks': 'not-for-you',
      'keys/AuthKey_1.p8': 'not-for-you',
      'keys/debug.keystore': '',
      '.env.production': 'API_SECRET=not-for-you\n',
      'config/google-services.json': '{"current_key":"not-for-you"}',
    })
    const { findings } = diagnose(root)
    const files_ = (rule: string): (string | null)[] => findings.filter((item) => item.rule === rule).map(({ file }) => file)
    expect(files_('secrets/app-file').sort()).toEqual(['.env.production', 'keys/AuthKey_1.p8', 'keys/upload.jks'])
    expect(files_('gitignore/firebase')).toEqual(['config/google-services.json'])
    expect(files_('gitignore/app-files')).toEqual(['.gitignore'])
    expect(JSON.stringify(findings)).not.toContain('not-for-you')
  })
})

describe('detection', () => {
  const detect = (files: Record<string, string>): string => detectPreset(readProject(tempProject(files))).id

  it.each<[string, string, Record<string, string>]>([
    ['expo', 'Expo with native folders', { 'package.json': pkg(['expo', 'react-native']), 'ios/Podfile': '', 'metro.config.js': '' }],
    ['generic', 'a shared package for React Native', { 'package.json': pkg(['react-native']) }],
    ['ionic-capacitor', 'Ionic with Angular', { 'package.json': pkg(['@ionic/angular', '@angular/core']), 'angular.json': '{}' }],
    ['ionic-capacitor', 'React and Capacitor without Ionic', { 'package.json': pkg(['@capacitor/core', 'react', 'react-dom', 'vite']), 'capacitor.config.json': '{}' }],
    ['angular', 'Angular that only adds Capacitor', { 'package.json': pkg(['@capacitor/core', '@angular/core']), 'capacitor.config.ts': '' }],
    ['nextjs', 'Next.js inside Capacitor', { 'package.json': pkg(['next', '@capacitor/core', '@ionic/react']), 'capacitor.config.ts': '' }],
    ['generic', 'a Capacitor plugin', { 'package.json': pkg(['@capacitor/core']), 'Package.swift': '' }],
    ['generic', 'Dart without Flutter', { 'pubspec.yaml': 'name: x\ndependencies:\n  http: ^1.0.0\n' }],
    ['generic', 'Kotlin for the server', { 'build.gradle.kts': 'plugins { kotlin("jvm") }' }],
    ['spring-boot', 'Spring Boot with Kotlin', { 'build.gradle.kts': 'plugins { id("org.springframework.boot"); kotlin("jvm") }' }],
    ['kotlin-multiplatform', 'a multiplatform project with an Android app', { 'build.gradle.kts': '', 'gradle/libs.versions.toml': KMP }],
    ['android-kotlin', 'an older Android project', { 'build.gradle': "classpath 'com.android.tools.build:gradle:8.1.0'", 'app/build.gradle': '' }],
    ['swift-package', 'a Swift package', { 'Package.swift': '' }],
    ['generic', 'an npm package with native code in Swift', { 'package.json': pkg(['node-addon-api']), 'Package.swift': '' }],
    ['generic', 'an app only for macOS', { 'App.xcodeproj/project.pbxproj': 'MACOSX_DEPLOYMENT_TARGET = 15.0; SWIFT_VERSION = 6.0;' }],
    ['generic', 'an app in Objective-C', { 'App.xcodeproj/project.pbxproj': 'IPHONEOS_DEPLOYMENT_TARGET = 15.0;' }],
    ['generic', '.NET without MAUI', { 'App.csproj': '<Project Sdk="Microsoft.NET.Sdk.Web"/>' }],
  ])('chooses %s for %s', (id, _, files) => {
    expect(detect(files)).toBe(id)
  })
})

describe('files that sign the app', () => {
  const FILES = { 'pubspec.yaml': FLUTTER, 'test/a_test.dart': '', 'android/app/release.jks': '', 'android/key.properties': '' }
  const about = (files: Record<string, string>): string[] => rulesOf(tempProject(files)).filter((rule) => /app-file|firebase/.test(rule))

  it('counts the .gitignore of the platform folders, as Git does', () => {
    const ignored = { 'android/.gitignore': 'key.properties\nlocal.properties\nkeystore.properties\n**/*.jks\n**/*.keystore\n', 'ios/.gitignore': '*.p8\n*.p12\n*.mobileprovision\n' }
    expect(about({ ...FILES, ...ignored })).toEqual([])
    expect(about(FILES)).toEqual(['secrets/app-file', 'secrets/app-file', 'gitignore/app-files'])
  })

  it('accepts an environment file without credentials', () => {
    const env = (text: string): boolean => about({ 'pubspec.yaml': FLUTTER, '.env': text }).includes('secrets/app-file')
    expect(env('API_URL=https://example.com\nVITE_API_KEY=public\nAPI_TOKEN=\nDB_PASSWORD=your-password\n')).toBe(false)
    expect(env('export PAYMENTS_API_KEY="abc"\n')).toBe(true)
  })

  it('says nothing in a project that is not an app', () => {
    expect(about({ 'package.json': pkg(['next']), 'certs/dev.p12': '' })).toEqual([])
  })
})

describe('koder new', () => {
  const base = { yes: true, dryRun: false, skills: false, skipInstall: false, name: 'my-app' }

  it('says how to create the project when there is no official generator', async () => {
    const run = vi.fn<(command: Command) => Promise<number>>()
    await expect(create({ ...base, cwd: tempDir(), framework: 'kmp', run })).rejects.toThrow(/kmp\.jetbrains\.com[\s\S]*npx koder-cli add/)
    expect(run).not.toHaveBeenCalled()
  })

  it('points to Xcode for an app of iOS', async () => {
    await expect(create({ ...base, cwd: tempDir(), framework: 'ios' })).rejects.toThrow(/File > New > Project[\s\S]*npx koder-cli add/)
  })

  it('does not take the old tool of the Android SDK for the Android CLI', async () => {
    const run = vi.fn<(command: Command) => Promise<number>>()
    for (const answer of [null, 'Error: Invalid command --version']) {
      await expect(create({ ...base, cwd: tempDir(), framework: 'android', run, probe: () => answer })).rejects.toThrow(/Android CLI: https:\/\/developer\.android\.com/)
    }
    expect(run).not.toHaveBeenCalled()
  })

  it('refuses a package manager that the generator does not support, and does not choose it by itself', async () => {
    const run = vi.fn<(command: Command) => Promise<number>>(async () => 1)
    await expect(create({ ...base, cwd: tempDir(), framework: 'rn', packageManager: 'pnpm', run })).rejects.toThrow(/does not support pnpm\. Use npm, yarn, bun/)
    vi.stubEnv('npm_config_user_agent', 'pnpm/11.9.0')
    await expect(create({ ...base, cwd: tempDir(), framework: 'rn', run })).rejects.toThrow(/generator failed/)
    vi.unstubAllEnvs()
    expect(run.mock.calls[0]![0].args.join(' ')).toContain('--pm npm')
  })

  it('writes names that each platform accepts', () => {
    expect([typeName('my-app'), snakeName('my-app'), applicationId('my-app')]).toEqual(['MyApp', 'my_app', 'com.example.myapp'])
    expect([typeName('2fa.app'), snakeName('2fa.app'), applicationId('2fa.app')]).toEqual(['App2faApp', 'app_2fa_app', 'com.example.app2faapp'])
    const command = (id: string, packageManager: PackageManager = 'npm'): string =>
      [findPreset(id)!.generator!({ name: 'my-app', cwd: '.', packageManager, skipInstall: true, agents: [] })].flat().map(formatCommand).join('\n')
    expect(command('react-native')).toContain('init MyApp --directory my-app --title my-app --package-name com.example.myapp')
    expect(command('flutter')).toBe('flutter --suppress-analytics create --org com.example --project-name my_app --platforms android,ios --no-pub my-app')
    expect(command('android-kotlin')).toBe('android --no-metrics create --name=my-app --application-id=com.example.myapp --namespace=com.example.myapp --output=my-app empty-activity')
    expect(command('swift-package')).toBe('swift package init --type library --name my-app')
    expect(command('dotnet-maui')).toMatch(/^DOTNET_CLI_TELEMETRY_OPTOUT=1 .*--name MyApp --output my-app/)
    expect(command('ionic-capacitor')).toMatch(/^CI=1 .*--no-interactive$/)
  })
})
