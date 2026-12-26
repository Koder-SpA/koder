import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import type { RunCommand } from '../../src/lib/exec.js'
import { packageRoot } from '../../src/lib/package-info.js'
import { findPreset, presets } from '../../src/presets/index.js'
import { read, runAdd, tempProject } from '../helpers.js'

const remote = presets.flatMap(({ id, mcp }) => mcp.flatMap((server) => ('url' in server ? [{ id, name: server.name, url: server.url }] : [])))

describe('documentation servers', () => {
  it.each(remote)('$name of $id uses HTTPS, has no key and is in the instructions', ({ id, name, url }) => {
    const { protocol, search, username, password } = new URL(url)
    expect({ protocol, search, username, password }).toEqual({ protocol: 'https:', search: '', username: '', password: '' })
    expect(readFileSync(join(packageRoot(), `harness/presets/${id}.md`), 'utf8')).toContain(`\`${name}\` MCP server`)
  })

  it.each([
    ['laravel', ['laravel-docs']],
    ['dotnet-maui', ['microsoft-learn']],
    ['kotlin-multiplatform', ['kotlinlang', 'klibs']],
    ['android-kotlin', ['kotlinlang']],
  ])('of %s are %j', (id, names) => {
    expect(findPreset(id)!.mcp.map((server) => server.name)).toEqual(names)
  })

  it('of Kotlin Multiplatform are both in the project', async () => {
    const root = tempProject({ 'build.gradle.kts': '', 'gradle/libs.versions.toml': '[plugins]\nkotlinMultiplatform = { id = "org.jetbrains.kotlin.multiplatform" }\n' })
    await runAdd(root)
    expect(JSON.parse(read(root, '.mcp.json')).mcpServers).toMatchObject({ klibs: { url: 'https://api.klibs.io/mcp' }, kotlinlang: { url: 'https://mcp.kotlinlang.org/mcp' } })
  })

  it('reaches the files of each agent', async () => {
    const root = tempProject({ 'composer.json': '{"require":{"laravel/framework":"^13.0"}}', artisan: '' })
    await runAdd(root, { agents: ['claude-code', 'codex', 'opencode'] })
    for (const file of ['.mcp.json', '.codex/config.toml', 'opencode.json']) expect(read(root, file)).toContain('https://laravel.com/mcp')
  })
})

describe('the skills that come with Xcode', () => {
  it.each<[string, Record<string, string>]>([
    ['swift-ios', { 'App.xcodeproj/project.pbxproj': 'IPHONEOS_DEPLOYMENT_TARGET = 26.0; SWIFT_VERSION = 6.0;' }],
    ['swift-package', { 'Package.swift': '' }],
  ])('are explained in %s, and koder runs nothing', async (id, files) => {
    const root = tempProject(files)
    const run = vi.fn<RunCommand>(async () => 0)
    await runAdd(root, { framework: id, skills: true, run })
    const instructions = read(root, 'AGENTS.md')
    expect(instructions).toContain('`xcrun agent skills export` in Xcode 27')
    expect(instructions).toContain('`xcrun mcpbridge run-agent skills export` in Xcode 26')
    expect(run).not.toHaveBeenCalled()
  })
})
