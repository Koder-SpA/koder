import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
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
    ['laravel', 'laravel-docs'],
    ['dotnet-maui', 'microsoft-learn'],
    ['kotlin-multiplatform', 'kotlinlang'],
    ['android-kotlin', 'kotlinlang'],
  ])('of %s is %s', (id, name) => {
    expect(findPreset(id)!.mcp.map((server) => server.name)).toEqual([name])
  })

  it('reaches the files of each agent', async () => {
    const root = tempProject({ 'composer.json': '{"require":{"laravel/framework":"^13.0"}}', artisan: '' })
    await runAdd(root, { agents: ['claude-code', 'codex', 'opencode'] })
    for (const file of ['.mcp.json', '.codex/config.toml', 'opencode.json']) expect(read(root, file)).toContain('https://laravel.com/mcp')
  })
})
