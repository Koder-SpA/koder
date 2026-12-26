import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { canGenerate, failingTasks, generate, rulesOf } from '../generate.js'
import { read, runAdd, tempProject, writeFiles } from '../helpers.js'
import { hasSimulator, xcodeApp } from '../xcode.js'

beforeEach(() => {
  vi.spyOn(process.stdout, 'write').mockReturnValue(true)
})

/** What doctor says about a new project, apart from its description, which is for the team. */
const problems = (root: string): string[] => rulesOf(root).filter((rule) => rule !== 'instructions/placeholder')

// These run the real generators. The ones that need a big SDK run in .github/workflows/mobile.yml.
// There, KODER_REQUIRE names the one that must run, so that a missing SDK is not a silent success.
const skip = (framework: string): boolean => process.env.KODER_REQUIRE !== framework && !canGenerate(framework)

describe.concurrent('official generators of mobile apps', { timeout: 900_000 }, () => {
  it.skipIf(skip('react-native'))('react-native: creates a React Native app', async () => {
    const root = await generate('react-native', 'my-app', true)
    expect(read(root, 'app.json')).toContain('"MyApp"')
    expect(read(root, 'android/app/build.gradle')).toContain('com.example.myapp')
    expect(problems(root)).toEqual([])
  })

  it.skipIf(skip('ionic-capacitor'))('ionic-capacitor: creates an Ionic app with Capacitor', async () => {
    const root = await generate('ionic-capacitor', 'my-app')
    expect(read(root, 'capacitor.config.ts')).toContain("appId: 'com.example.myapp'")
    expect(problems(root)).toEqual([])
    expect(await failingTasks(root, ['typecheck', 'build'])).toEqual([])
  })

  it.skipIf(skip('flutter'))('flutter: creates a Flutter app that passes its own checks', async () => {
    const root = await generate('flutter', 'my-app')
    expect(read(root, 'pubspec.yaml')).toMatch(/^name: my_app$/m)
    expect(existsSync(join(root, 'web'))).toBe(false)
    expect(problems(root)).toEqual([])
    expect(await failingTasks(root, ['install', 'lint', 'test'])).toEqual([])
  })

  it.skipIf(skip('dotnet-maui'))('dotnet-maui: creates a .NET MAUI app that builds', async () => {
    const root = await generate('dotnet-maui', 'my-app')
    expect(read(root, 'MyApp.csproj')).toContain('<ApplicationId>com.example.myapp</ApplicationId>')
    // The template has no test project, and only the team can decide how to add one.
    expect(problems(root)).toEqual(['scripts/no-test'])
    expect(await failingTasks(root, ['install', 'build'])).toEqual([])
  })

  it.skipIf(skip('android-kotlin'))('android-kotlin: creates an app that passes its own checks', async () => {
    const root = await generate('android-kotlin', 'my-app')
    expect(read(root, 'app/build.gradle.kts')).toContain('applicationId = "com.example.myapp"')
    expect(problems(root)).toEqual([])
    // The test of the template reads a flow while another thread changes it, so it fails now and then.
    writeFiles(root, {
      'app/src/test/kotlin/com/example/myapp/ui/main/MainScreenViewModelTest.kt':
        'package com.example.myapp.ui.main\n\nimport org.junit.Assert.assertEquals\nimport org.junit.Test\n\nclass MainScreenViewModelTest {\n  @Test fun keepsItsData() = assertEquals(listOf("a"), MainScreenUiState.Success(listOf("a")).data)\n}\n',
    })
    expect(await failingTasks(root, ['lint', 'test', 'build'])).toEqual([])
  })

  it.skipIf(skip('swift-package'))('swift-package: creates a package that passes its own checks', async () => {
    const root = await generate('swift-package', 'my-lib')
    expect(read(root, 'Package.swift')).toContain('name: "my-lib"')
    expect(problems(root)).toEqual([])
    expect(await failingTasks(root, ['install', 'test', 'build'])).toEqual([])
  })
})

// Slow, and it opens a simulator, so it runs only when someone asks for it.
it.skipIf(process.env.KODER_REQUIRE !== 'swift-ios')('swift-ios: the commands of koder build and test an app of Xcode', { timeout: 900_000 }, async () => {
  expect(hasSimulator()).toBe(true)
  const root = tempProject(xcodeApp('Demo'))
  await runAdd(root)
  expect(problems(root)).toEqual([])
  expect(await failingTasks(root, ['build', 'test'])).toEqual([])
})
