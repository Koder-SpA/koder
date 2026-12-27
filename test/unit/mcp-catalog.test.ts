import { describe, expect, it } from 'vitest'
import { filterCatalog, parseServers } from '../../src/commands/mcp.js'
import { CATALOG, CATEGORIES, catalogServers, transportOf } from '../../src/mcp/catalog.js'
import { findPreset, presets } from '../../src/presets/index.js'

const SECRET = /(token|secret|password|api[-_]?key|bearer|authorization)/i

describe.each(CATALOG)('$id', (entry) => {
  it('has every field in the right shape', () => {
    expect(entry.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    expect(entry.publisher).not.toBe('')
    expect(entry.purpose).toMatch(/^[A-Z].*[^.]$/)
    expect(Object.keys(CATEGORIES)).toContain(entry.category)
    expect(['stable', 'experimental']).toContain(entry.status)
    expect(new URL(entry.docs).protocol).toBe('https:')
    for (const id of entry.frameworks) expect(findPreset(id)?.id, id).toBe(id)
    // It goes in a row of a Markdown table.
    expect([entry.purpose, entry.note ?? ''].join()).not.toMatch(/[|\n]/)
  })

  it('has an address without credentials, and a fixed version', () => {
    const { server } = entry
    if ('url' in server) {
      const { protocol, search, hash, username, password } = new URL(server.url)
      expect({ protocol, search, hash, username, password }).toEqual({ protocol: 'https:', search: '', hash: '', username: '', password: '' })
      expect(transportOf(entry)).toBe('http')
      return
    }
    expect(transportOf(entry)).toBe('stdio')
    expect(server.command).toMatch(/^[a-z]+$/)
    expect(server.args.join(' ')).not.toMatch(SECRET)
    // The lockfile of an Angular project pins its CLI.
    if (server.command === 'npx' && entry.id !== 'angular-cli') expect(server.args.slice(0, 2)).toEqual(['-y', expect.stringMatching(/.@\d+\.\d+\.\d+/)])
    if (server.command === 'dnx') expect(server.args[0]).toMatch(/@\d+\.\d+\.\d+$/)
  })
})

describe('the catalog', () => {
  it('has no repeated names or addresses', () => {
    expect(new Set(CATALOG.map(({ id }) => id)).size).toBe(CATALOG.length)
    expect(new Set(CATALOG.map(({ server }) => JSON.stringify(server))).size).toBe(CATALOG.length)
  })

  it('turns off the data that Chrome DevTools sends', () => {
    expect(catalogServers('chrome-devtools')).toEqual([{ name: 'chrome-devtools', command: 'npx', args: ['-y', expect.any(String), '--no-usage-statistics', '--no-performance-crux'] }])
  })

  it('leaves the obsolete server of Postgres out', () => {
    expect(JSON.stringify(CATALOG)).not.toContain('server-postgres')
  })

  it('is where the presets take theirs, and none of those needs an account or is experimental', () => {
    for (const { mcp } of presets) {
      for (const { name, ...server } of mcp) expect(CATALOG.find(({ id }) => id === name)).toMatchObject({ server, account: false, status: 'stable' })
    }
  })
})

describe('koder mcp list', () => {
  const ids = (words: string[], account?: boolean): string[] => filterCatalog(words, account).map(({ id }) => id)

  it('filters by framework, service, category and account', () => {
    expect(ids(['next.js'])).toEqual(['next-devtools'])
    expect(ids(['Supabase', 'github'])).toEqual(['supabase', 'github'])
    expect(ids(['databases'])).toContain('neon')
    expect(ids(['laravel'], true)).toEqual(['laravel-cloud', 'laravel-nightwatch'])
    expect([...ids([], true), ...ids([], false)].sort()).toEqual(ids([]).sort())
  })
})

describe('the names of --mcp', () => {
  it('are checked, with a suggestion', () => {
    expect(parseServers(['supabase, GitHub', 'supabase'])).toEqual(['supabase', 'github'])
    expect(() => parseServers(['supabse'])).toThrow('koder has no MCP server called "supabse". Did you mean supabase? See all of them with "npx koder-cli mcp list".')
    expect(() => parseServers(['devtools'])).toThrow('Did you mean next-devtools or chrome-devtools?')
    expect(() => parseServers(['zzz'])).toThrow(/called "zzz"\. See all/)
    expect(() => parseServers([','])).toThrow(/Give the name/)
  })
})
