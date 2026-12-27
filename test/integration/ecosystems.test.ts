import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { doctor } from '../../src/commands/doctor.js'
import { create } from '../../src/commands/new.js'
import { diagnose } from '../../src/doctor/index.js'
import { ecosystemOf, projectTasks } from '../../src/ecosystems/index.js'
import type { Command } from '../../src/lib/exec.js'
import { readProject } from '../../src/lib/project.js'
import { generic } from '../../src/presets/generic.js'
import { presets, type Preset } from '../../src/presets/index.js'
import { read, runAdd, snapshot, tempDir, tempProject, writeFiles } from '../helpers.js'

beforeEach(() => {
  vi.spyOn(process.stdout, 'write').mockReturnValue(true)
})

type Example = { files: Record<string, string>; ecosystem: string; commands: string[] }

/** Healthy projects, without a supported framework. */
const EXAMPLES: Record<string, Example> = {
  'Python with uv': {
    files: { 'pyproject.toml': '[project]\nname = "x"\ndependencies = ["httpx>=0.27"]\n[dependency-groups]\ndev = ["pytest>=8", "ruff", "mypy"]\n', 'uv.lock': '' },
    ecosystem: 'python',
    commands: ['uv sync', 'uv run ruff check .', 'uv run mypy .', 'uv run pytest'],
  },
  'Python with Poetry': {
    files: { 'pyproject.toml': '[tool.poetry.dependencies]\npython = "^3.12"\n[tool.poetry.group.dev.dependencies]\npytest = "^8"\nruff = "*"\n' },
    ecosystem: 'python',
    commands: ['poetry install', 'poetry run ruff check .', 'poetry run pytest'],
  },
  'Python with pip': {
    files: { 'requirements.txt': 'httpx==0.27 # client\n', 'requirements-dev.txt': '-r requirements.txt\nflake8\n', 'tests/test_x.py': '' },
    ecosystem: 'python',
    commands: ['pip install -r requirements.txt -r requirements-dev.txt', 'flake8', 'python -m unittest discover -s tests'],
  },
  PHP: {
    files: { 'composer.json': '{"scripts":{"test":"phpunit"},"require-dev":{"phpunit/phpunit":"^12","laravel/pint":"^1","phpstan/phpstan":"^2"}}' },
    ecosystem: 'php',
    commands: ['composer install', 'vendor/bin/pint --test', 'vendor/bin/phpstan analyse', 'composer test'],
  },
  Ruby: {
    files: { Gemfile: 'source "https://rubygems.org"\ngem "rspec"\ngroup :development do\n  gem "rubocop", require: false\nend\n' },
    ecosystem: 'ruby',
    commands: ['bundle install', 'bundle exec rubocop', 'bundle exec rspec'],
  },
  'Java with Maven': { files: { 'pom.xml': '<project/>', mvnw: '' }, ecosystem: 'java', commands: ['./mvnw test', './mvnw package'] },
  'Java with Gradle': {
    files: { 'build.gradle.kts': 'plugins { id("com.diffplug.spotless") }', gradlew: '' },
    ecosystem: 'java',
    commands: ['./gradlew spotlessCheck', './gradlew test', './gradlew build'],
  },
  Go: {
    files: { 'go.mod': 'module example.com/x\n', 'main.go': 'package main\n' },
    ecosystem: 'go',
    commands: ['go mod download', 'go run .', 'go vet ./...', 'go test ./...', 'go build ./...'],
  },
  'Kotlin with Gradle': {
    files: { 'build.gradle.kts': 'plugins {\n  kotlin("jvm") version "2.3.20"\n  id("org.jlleitschuh.gradle.ktlint") version "14.0.0"\n}', gradlew: '' },
    ecosystem: 'kotlin',
    commands: ['./gradlew ktlintCheck', './gradlew test', './gradlew build'],
  },
  Dart: {
    files: { 'pubspec.yaml': 'name: x\ndev_dependencies:\n  test: ^1.25.0\n', 'test/x_test.dart': '' },
    ecosystem: 'dart',
    commands: ['dart pub get', 'dart analyze', 'dart test'],
  },
  'Swift package': {
    files: { 'Package.swift': 'let package = Package(name: "x", targets: [.testTarget(name: "xTests")])', '.swift-format': '{}' },
    ecosystem: 'swift',
    commands: ['swift package resolve', 'swift format lint --strict --recursive .', 'swift test', 'swift build'],
  },
  'macOS app': {
    files: { 'App.xcodeproj/project.pbxproj': 'MACOSX_DEPLOYMENT_TARGET = 15.0; SWIFT_VERSION = 6.0; productType = "com.apple.product-type.bundle.unit-test";' },
    ecosystem: 'swift',
    commands: ['xcodebuild test -scheme App -destination platform=macOS', 'xcodebuild build -scheme App -destination platform=macOS'],
  },
  '.NET': {
    files: { 'App.sln': '', 'src/App/App.csproj': '<Project Sdk="Microsoft.NET.Sdk"/>', 'test/App.Tests/App.Tests.csproj': '<PackageReference Include="xunit.v3" />' },
    ecosystem: 'dotnet',
    commands: ['dotnet restore', 'dotnet format --verify-no-changes', 'dotnet test', 'dotnet build'],
  },
}

const commandsOf = (root: string): string[] => projectTasks(readProject(root), generic).map(({ command }) => command.join(' '))
const checkRules = (root: string): string[] =>
  diagnose(root).findings.map(({ rule }) => rule).filter((rule) => /^(scripts\/|gitignore\/|instructions\/generic)/.test(rule))

describe.each(Object.entries(EXAMPLES))('%s', (_, { files, ecosystem, commands }) => {
  it('finds the real commands', () => {
    const root = tempProject(files)
    expect(ecosystemOf(readProject(root), generic)?.id).toBe(ecosystem)
    expect(commandsOf(root)).toEqual(commands)
  })

  it('gets a harness without anything from npm, and a second run changes nothing', async () => {
    const root = tempProject(files)
    await runAdd(root, { agents: ['claude-code', 'codex'] })
    const agents = read(root, 'AGENTS.md')
    for (const command of commands) expect(agents).toContain(`\`${command}\``)
    expect(agents).not.toMatch(/\b(npm|package\.json|node_modules)\b/)
    expect(existsSync(join(root, 'package.json'))).toBe(false)
    expect(checkRules(root)).toEqual([])
    const before = snapshot(root)
    await runAdd(root)
    expect(snapshot(root)).toEqual(before)
  })

  it('never gets advice about npm from doctor', () => {
    const { findings } = diagnose(tempProject({ ...files, 'AGENTS.md': '# x\n' }))
    const text = findings.map(({ message, fix, file }) => `${file} ${message} ${fix}`).join('\n')
    // "npx @koder-spa/koder" and "npx skills" are how koder itself runs.
    expect(text.replaceAll('npx @koder-spa/koder', '').replaceAll('npx skills', '')).not.toMatch(/npm|npx|package\.json|Vitest|script\b/i)
    expect(findings.map(({ rule }) => rule)).toContain('instructions/generic')
  })
})

describe('checks of each language', () => {
  const missing = (files: Record<string, string>) => diagnose(tempProject(files)).findings.filter(({ rule }) => rule.startsWith('scripts/'))

  it('asks for a test runner and a linter where the language has none', () => {
    for (const [file, content] of [['pyproject.toml', '[project]\nname = "x"\n'], ['composer.json', '{}'], ['Gemfile', '']] as const) {
      expect(missing({ [file]: content }).map(({ rule, file: at }) => [rule, at])).toEqual([['scripts/no-test', file], ['scripts/no-lint', file]])
    }
  })

  it('asks only for tests where the language already has a linter or a compiler', () => {
    for (const [file, content] of [['pubspec.yaml', 'name: x\n'], ['Package.swift', ''], ['App.csproj', '<Project/>']] as const) {
      expect(missing({ [file]: content }).map(({ rule, file: at }) => [rule, at])).toEqual([['scripts/no-test', file]])
    }
    expect(missing({ 'build.gradle.kts': 'plugins { kotlin("jvm") }' })).toEqual([])
    expect(missing({ 'pubspec.yaml': 'name: x\nworkspace:\n  - packages/a\n' })).toEqual([])
    expect(missing({ 'App.xcworkspace/contents.xcworkspacedata': '' })).toEqual([])
  })

  it('follows the tools that the project chose', () => {
    expect(commandsOf(tempProject({ 'pubspec.yaml': 'dependencies:\n  flutter:\n    sdk: flutter\n', '.fvmrc': '{}', 'test/a_test.dart': '' }))).toEqual(['fvm flutter pub get', 'fvm flutter analyze', 'fvm flutter test'])
    expect(commandsOf(tempProject({ 'Package.swift': '', '.swiftlint.yml': '' }))).toEqual(['swift package resolve', 'swiftlint lint --strict', 'swift build'])
  })

  it('names the workspace and a shared scheme of an Xcode project', () => {
    const files = { 'App.xcodeproj/project.pbxproj': 'SDKROOT = iphoneos;', 'App.xcodeproj/xcshareddata/xcschemes/App Dev.xcscheme': '', 'App.xcworkspace/contents.xcworkspacedata': '' }
    expect(commandsOf(tempProject(files))).toEqual(['xcodebuild build -workspace App.xcworkspace -scheme App Dev -destination generic/platform=iOS Simulator'])
  })

  it('accepts the usual ways to write a command', () => {
    const documented = (files: Record<string, string>, text: string) => missing({ ...files, 'AGENTS.md': text })
    expect(documented(EXAMPLES['Python with uv']!.files, 'Run `pytest -q`, `ruff check --fix` and `mypy src`.')).toEqual([])
    expect(documented(EXAMPLES['Java with Maven']!.files, 'Run `mvn test`.')).toEqual([])
    expect(documented(EXAMPLES.Go!.files, 'Run `make test` and `make lint`.')).toEqual([])
    expect(documented(EXAMPLES.Go!.files, 'Write good tests.').map(({ rule }) => rule)).toEqual(['scripts/undocumented', 'scripts/undocumented'])
  })

  it('uses the Makefile when there is no other command', () => {
    expect(commandsOf(tempProject({ 'requirements.txt': 'httpx\n', Makefile: 'test: build\n\t./run\nlint := x\n' }))).toEqual(['pip install -r requirements.txt', 'make test'])
  })

  it('survives broken manifests', () => {
    for (const file of ['pyproject.toml', 'composer.json', 'Gemfile', 'pom.xml', 'go.mod', 'pubspec.yaml', 'Package.swift', 'App.csproj', 'build.gradle.kts']) expect(() => diagnose(tempProject({ [file]: '{ [nope' }))).not.toThrow()
  })
})

describe('projects with files of several languages', () => {
  const PACKAGE = JSON.stringify({ scripts: { build: 'vite build' }, devDependencies: { typescript: '^6' } })
  const idOf = (files: Record<string, string>) => ecosystemOf(readProject(tempProject({ 'package.json': PACKAGE, ...files })), generic)?.id

  it('does not take a package.json for assets as the language of the project', async () => {
    for (const [file, id] of [['go.mod', 'go'], ['pom.xml', 'java'], ['composer.json', 'php'], ['pyproject.toml', 'python'], ['manage.py', 'python'], ['pubspec.yaml', 'dart'], ['App.sln', 'dotnet']] as const) {
      expect(idOf({ [file]: '' })).toBe(id)
    }
    const root = tempProject({ 'package.json': PACKAGE, 'composer.json': '{}' })
    await runAdd(root)
    expect(read(root, 'package.json')).toBe(PACKAGE)
  })

  it('does not take a helper file of a Node.js project as its language', () => {
    expect(idOf({ Gemfile: 'gem "cocoapods"\n' })).toBe('node')
    expect(idOf({ 'requirements.txt': 'mkdocs\n' })).toBe('node')
    expect(idOf({ 'Package.swift': '' })).toBe('node')
  })
})

describe('koder doctor --code-health', () => {
  it('runs the linter of the language', async () => {
    const commands: string[] = []
    const run = async ({ command, args }: Command): Promise<number> => (commands.push([command, ...args].join(' ')), 0)
    await doctor({ path: tempProject(EXAMPLES.Go!.files), format: 'text', codeHealth: true, run })
    expect(commands).toEqual(['go vet ./...'])
  })
})

describe('koder new for other languages', () => {
  const preset: Preset = {
    ...generic,
    id: 'generic-go',
    name: 'Example',
    ecosystem: 'go',
    requires: [{ name: 'Go', version: ['go', 'version'], matches: /^go version/, install: 'https://go.dev/doc/install' }],
    generator: ({ name, cwd }) => [{ command: 'go', args: ['mod', 'init', name], cwd: join(cwd, name) }],
  }
  const base = { framework: preset.id, name: 'api', yes: true, dryRun: false, skills: false, skipInstall: true }

  beforeEach(() => {
    presets.unshift(preset)
    return () => void presets.splice(presets.indexOf(preset), 1)
  })

  it('says what is missing and where to get it, and changes nothing', async () => {
    const run = vi.fn<(command: Command) => Promise<number>>()
    for (const answer of [null, 'go is not installed. To get it, run: sudo something']) {
      const cwd = tempDir()
      await expect(create({ ...base, cwd, run, probe: () => answer })).rejects.toThrow(/Go: https:\/\/go\.dev\/doc\/install[\s\S]*does not install/)
      expect(existsSync(join(cwd, 'api'))).toBe(false)
    }
    expect(run).not.toHaveBeenCalled()
  })

  it('stops when the generator leaves no project', async () => {
    await expect(create({ ...base, cwd: tempDir(), run: async () => 0, probe: () => 'go version go1.26' })).rejects.toThrow(/without creating go\.mod/)
  })

  it('refuses --pm', async () => {
    await expect(create({ ...base, cwd: tempDir(), packageManager: 'pnpm' })).rejects.toThrow(/--pm is only for JavaScript/)
  })

  it('creates the folder of the project before running a command in it', async () => {
    const cwd = tempDir()
    const run = async (command: Command): Promise<number> => (writeFiles(command.cwd, { 'go.mod': 'module api\n' }), 0)
    // The conventions come from harness/presets, so this example stops right after the generator.
    await expect(create({ ...base, cwd, run, probe: () => 'go version go1.26' })).rejects.toThrow(/generic-go/)
    expect(read(cwd, 'api/go.mod')).toBe('module api\n')
  })
})
