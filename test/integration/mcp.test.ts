import { parse as parseToml } from 'smol-toml'
import * as clack from '@clack/prompts'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { koder, koderResult } from '../../scripts/generated.js'
import { adapters } from '../../src/agents/index.js'
import { addServers, listServers } from '../../src/commands/mcp.js'
import { create } from '../../src/commands/new.js'
import { diagnose } from '../../src/doctor/index.js'
import { readProject } from '../../src/lib/project.js'
import { read, runAdd, snapshot, tempDir, tempProject, writeFiles } from '../helpers.js'

vi.mock('@clack/prompts', async (original) => ({
  ...(await original<typeof clack>()),
  intro: vi.fn<typeof clack.intro>(),
  groupMultiselect: vi.fn<typeof clack.groupMultiselect>(),
  confirm: vi.fn<typeof clack.confirm>(),
}))

const NEXT = { 'package.json': JSON.stringify({ name: 'shop', scripts: { test: 'vitest run' }, dependencies: { next: '16' } }) }
const SUPABASE = 'https://mcp.supabase.com/mcp'
const yes = { yes: true, dryRun: false }
const json = (root: string, path: string) => JSON.parse(read(root, path))

let output = ''
function terminal(value: boolean): void {
  Object.defineProperty(process.stdin, 'isTTY', { value, configurable: true })
  Object.defineProperty(process.stdout, 'isTTY', { value, configurable: true })
}
beforeEach(() => {
  output = ''
  vi.mocked(clack.groupMultiselect).mockReset()
  vi.mocked(clack.confirm).mockReset().mockResolvedValue(true)
  vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
    output += String(chunk)
    return true
  })
})
afterEach(() => terminal(false))

describe('koder mcp add', () => {
  it('writes only the MCP file of each agent, once', async () => {
    const root = tempProject(NEXT)
    await addServers({ path: root, names: ['supabase', 'playwright'], agents: ['claude-code', 'codex', 'opencode', 'gemini-cli'], ...yes })
    const files = Object.keys(snapshot(root)).filter((path) => path !== 'package.json').sort()
    expect(files).toEqual(['.codex/config.toml', '.gemini/settings.json', '.mcp.json', 'opencode.json'])
    const args = ['-y', '@playwright/mcp@0.0.88']
    expect(json(root, '.mcp.json')).toEqual({ mcpServers: { supabase: { type: 'http', url: SUPABASE }, playwright: { command: 'npx', args } } })
    expect(parseToml(read(root, '.codex/config.toml'))).toEqual({ mcp_servers: { supabase: { url: SUPABASE }, playwright: { command: 'npx', args } } })
    expect(json(root, 'opencode.json')).toEqual({ mcp: { servers: { supabase: { type: 'remote', url: SUPABASE }, playwright: { type: 'local', command: ['npx', ...args] } } } })
    // The adapter also sets the names of the instructions there, and that is part of the harness.
    expect(json(root, '.gemini/settings.json')).toEqual({ mcpServers: { supabase: { httpUrl: SUPABASE }, playwright: { command: 'npx', args } } })

    const before = snapshot(root)
    await addServers({ path: root, names: ['supabase', 'playwright'], ...yes })
    expect(snapshot(root)).toEqual(before)
    expect(output).toContain('Everything is up to date.')
  })

  it.each(adapters.filter(({ mcp }) => mcp).map(({ id }) => id))('gives %s a file that doctor accepts', async (id) => {
    const root = tempProject(NEXT)
    await addServers({ path: root, names: ['github,chrome-devtools'], agents: [id], ...yes })
    const path = adapters.find((adapter) => adapter.id === id)!.mcp!.path(readProject(root))
    expect(read(root, path)).toContain('https://api.githubcopilot.com/mcp/')
    expect(diagnose(root).findings.filter(({ rule }) => /^(mcp|config|secrets)\//.test(rule))).toEqual([])
  })

  it('keeps what the user has, and says it before writing', async () => {
    const mine = '{\n  // ours\n  "mcpServers": {\n    "supabase": {\n      "command": "mine"\n    }\n  }\n}\n'
    const root = tempProject({ ...NEXT, '.mcp.json': mine, 'CLAUDE.md': 'x' })
    await addServers({ path: root, names: ['supabase', 'linear'], ...yes, dryRun: true })
    expect(read(root, '.mcp.json')).toBe(mine)
    expect(output).toMatch(/= supabase[\s\S]*already in \.mcp\.json[\s\S]*\+ linear +https:\/\/mcp\.linear\.app\/mcp[\s\S]*needs account[\s\S]*goes in \.mcp\.json/)
    await addServers({ path: root, names: ['supabase', 'linear'], ...yes })
    expect(read(root, '.mcp.json')).toContain('// ours')
    expect(read(root, '.mcp.json')).toContain('"supabase": {\n      "command": "mine"\n    }')
    expect(read(root, '.mcp.json')).toContain('https://mcp.linear.app/mcp')
  })

  it('warns about what is experimental, about another framework or for an agent without a file', async () => {
    const root = tempProject(NEXT)
    await addServers({ path: root, names: ['gopls'], agents: ['claude-code', 'hermes-agent'], ...yes })
    expect(output).toContain('Its authors call it experimental')
    expect(output).toContain('It is about Go, and this project uses Next.js.')
    expect(output).toContain('Hermes Agent has no MCP file')
  })

  it('stops without an agent, a terminal or a correct name, and writes nothing', async () => {
    const root = tempProject(NEXT)
    const before = snapshot(root)
    await expect(addServers({ path: root, names: ['github'], ...yes })).rejects.toThrow(/found no agent/)
    await expect(addServers({ path: root, names: ['github'], agents: ['hermes-agent'], ...yes })).rejects.toThrow(/no MCP file/)
    await expect(addServers({ path: root, names: ['github'], agents: ['codex'], yes: false, dryRun: false })).rejects.toThrow(/no terminal/)
    await expect(addServers({ path: root, ...yes })).rejects.toThrow(/needs a terminal/)
    await expect(runAdd(root, { mcp: ['nope'] })).rejects.toThrow(/no MCP server called "nope"/)
    expect(snapshot(root)).toEqual(before)
  })
})

describe('the list of the menu', () => {
  it('puts the framework first, and leaves out what is there or is about another one', async () => {
    terminal(true)
    const root = tempProject({ ...NEXT, '.mcp.json': '{"mcpServers":{"vercel":{"url":"https://mcp.vercel.com"}}}' })
    vi.mocked(clack.groupMultiselect).mockResolvedValueOnce(['stripe'])
    await addServers({ path: root, agents: ['claude-code'], yes: false, dryRun: false })
    const [{ options, initialValues }] = vi.mocked(clack.groupMultiselect).mock.calls[0]!
    const values = Object.values(options).flat().map(({ value }) => value)
    expect(Object.keys(options)[0]).toBe('For Next.js')
    expect(values).toEqual(expect.arrayContaining(['next-devtools', 'context7', 'stripe']))
    for (const id of ['vercel', 'gopls', 'laravel-docs']) expect(values).not.toContain(id)
    expect(Object.values(options).flat().find(({ value }) => value === 'stripe')?.label).toBe('stripe · needs account · experimental')
    // Nothing is chosen for the user.
    expect(initialValues ?? []).toEqual([])
    expect(json(root, '.mcp.json').mcpServers.stripe).toEqual({ type: 'http', url: 'https://mcp.stripe.com' })
  })

  it('changes nothing when the answer is no, or nothing is chosen', async () => {
    terminal(true)
    const root = tempProject(NEXT)
    const before = snapshot(root)
    const options = { path: root, agents: ['claude-code'], yes: false, dryRun: false }
    vi.mocked(clack.groupMultiselect).mockResolvedValueOnce(['stripe'])
    vi.mocked(clack.confirm).mockResolvedValueOnce(false)
    await addServers(options)
    vi.mocked(clack.groupMultiselect).mockResolvedValueOnce([])
    await addServers(options)
    expect(snapshot(root)).toEqual(before)
  })
})

describe('--mcp in koder add and koder new', () => {
  it('adds nothing else by default', async () => {
    const root = tempProject(NEXT)
    await runAdd(root)
    expect(Object.keys(json(root, '.mcp.json').mcpServers)).toEqual(['context7', 'next-devtools'])
    expect(json(root, '.koder/harness.json')).not.toHaveProperty('mcp')
  })

  it('adds them to every agent, and later to a new one, but respects one that was deleted', async () => {
    const root = tempProject(NEXT)
    await runAdd(root)
    await runAdd(root, { mcp: ['supabase', 'github'] })
    expect(json(root, '.koder/harness.json').mcp).toEqual(['github', 'supabase'])
    const before = snapshot(root)
    await runAdd(root)
    await runAdd(root, { mcp: ['supabase', 'github'] })
    expect(snapshot(root)).toEqual(before)

    const config = json(root, '.mcp.json')
    delete config.mcpServers.supabase
    writeFiles(root, { '.mcp.json': JSON.stringify(config) })
    await runAdd(root, { agents: ['codex'] })
    expect(Object.keys(json(root, '.mcp.json').mcpServers)).toEqual(['context7', 'next-devtools', 'github'])
    expect(Object.keys(parseToml(read(root, '.codex/config.toml')).mcp_servers!)).toEqual(['context7', 'next-devtools', 'github', 'supabase'])
  })

  it('does not change the score of doctor', async () => {
    const [without, added] = [tempProject(NEXT), tempProject(NEXT)]
    await runAdd(without)
    await runAdd(added, { mcp: ['supabase', 'stripe', 'playwright', 'gopls'] })
    expect(diagnose(added)).toEqual({ ...diagnose(without), project: 'shop' })
  })

  it('is shown in koder new before anything runs, and a wrong name stops it', async () => {
    const options = { cwd: tempDir(), framework: 'nextjs', name: 'web', agents: ['codex'], yes: true, dryRun: true, skills: false, skipInstall: true }
    await create({ ...options, mcp: ['vercel'] })
    expect(output).toMatch(/\+ vercel +https:\/\/mcp\.vercel\.com[\s\S]*goes in \.codex\/config\.toml/)
    const run = vi.fn<() => Promise<number>>(async () => 0)
    await expect(create({ ...options, dryRun: false, mcp: ['nope'], run })).rejects.toThrow(/called "nope"/)
    expect(run).not.toHaveBeenCalled()
  })
})

describe('the command line', () => {
  const project = (): string => tempProject({ ...NEXT, 'CLAUDE.md': 'x' })

  it.each([
    [['--mcp', 'supabase,github']],
    [['--mcp', 'supabase', 'github']],
    [['--mcp', 'supabase', '--mcp', 'github']],
    [['--mcp=supabase', 'github']],
    [['--mcp', 'supabase', 'github', '--agent', 'claude-code', 'codex']],
    [['--agent', 'codex', 'claude-code', '--mcp', 'supabase', 'github']],
  ])('koder add %j', (args) => {
    const text = koder(['add', '--dry-run', '--no-skills', ...args], project())
    expect(text).toMatch(/\+ supabase[\s\S]*\+ github/)
  })

  it('explains a word that is not a server, or that is also a folder', () => {
    const unknown = koderResult(['add', '--yes', '--mcp', 'supabase', 'nope'], project())
    expect(unknown).toMatchObject({ status: 2, stderr: expect.stringContaining('There is no folder "nope", and koder has no MCP server with that name') })
    const root = tempProject({ ...NEXT, 'github/x': '' })
    expect(koderResult(['add', '--yes', '--mcp', 'supabase', 'github'], root).stderr).toContain('"github" after "--mcp" can be an MCP server or a folder')
    expect(koderResult(['new', 'nextjs', '--dry-run', '--mcp', 'supabase', 'github'], tempDir()).stderr).toContain('can be an MCP server or the name of the project')
  })

  it('koder mcp reads names and agents, and lists', () => {
    const root = project()
    expect(koder(['mcp', 'add', 'linear', 'notion', '--agent', 'claude-code', 'codex', '--yes'], root)).toContain('Done. Changed .mcp.json, .codex/config.toml.')
    expect(koder(['mcp', 'list', 'linear'], root)).toMatch(/✓ linear[\s\S]*needs account · http · by Linear/)
    expect(koder(['mcp', 'list', '--no-account'], root)).not.toContain('needs account')
    expect(koderResult(['mcp'], root)).toMatchObject({ status: 2, stderr: expect.stringContaining('needs a terminal') })
    expect(koderResult(['mcp', 'remove', 'linear'], root).stderr).toContain('Unknown action "remove"')
  })

  it('shows the whole catalog in process', () => {
    listServers({ path: tempProject(NEXT), words: [] })
    expect(output).toMatch(/\d+ official MCP servers\. To add some/)
  })
})
