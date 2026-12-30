import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { parse as parseToml } from 'smol-toml'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { adapters, detectAgents, findAdapter } from '../../src/agents/index.js'
import { diagnose } from '../../src/doctor/index.js'
import { agentsBlock } from '../../src/harness/content.js'
import type { Command } from '../../src/lib/exec.js'
import { parseFrontmatter } from '../../src/lib/frontmatter.js'
import { readProject } from '../../src/lib/project.js'
import { presets } from '../../src/presets/index.js'
import { fakeSkills, read, runAdd, snapshot, tempProject } from '../helpers.js'

// A Next.js project gets every kind of piece: roles, workflows, path rules and both types of MCP server.
const NEXT = { 'package.json': '{"name":"shop","scripts":{"test":"vitest run"},"dependencies":{"next":"16.0.0"}}' }
const CONTEXT7 = 'https://mcp.context7.com/mcp'

const equip = async (agent: string, files: Record<string, string> = {}): Promise<string> => {
  const root = tempProject({ ...NEXT, ...files })
  await runAdd(root, { agents: [agent] })
  return root
}
const frontmatter = (root: string, path: string) => parseFrontmatter(read(root, path)).data
const json = (root: string, path: string) => JSON.parse(read(root, path))
const detected = (files: Record<string, string>): string[] => detectAgents(readProject(tempProject(files)))

beforeEach(() => void vi.spyOn(process.stdout, 'write').mockReturnValue(true))

describe.each(adapters.map((adapter) => adapter.id))('%s', (id) => {
  it('passes its own doctor, is detected later and does not change on a second run', async () => {
    const root = await equip(id)
    const broken = diagnose(root).findings.filter(({ rule }) => /^(workflow|config|mcp|secrets|gitignore)\/|not-(imported|loaded)|skills\/invalid/.test(rule))
    expect(broken).toEqual([])
    // Hermes is the only one that leaves no files of its own.
    if (id !== 'hermes-agent') expect(detectAgents(readProject(root))).toContain(id)

    const before = snapshot(root)
    await runAdd(root)
    expect(snapshot(root)).toEqual(before)
  })

  it('keeps the MCP servers of the user', async () => {
    const mcp = findAdapter(id)!.mcp
    if (mcp?.servers !== 'mcpServers') return
    const path = mcp.path(readProject(tempProject()))
    const root = await equip(id, { [path]: '{"mcpServers":{"context7":{"command":"mine"}}}' })
    expect(json(root, path).mcpServers.context7).toEqual({ command: 'mine' })
    expect(json(root, path).mcpServers).toHaveProperty('next-devtools')
  })
})

describe('an agent without an adapter', () => {
  it('koder doctor names it, and does not send the user to a command that changes nothing', async () => {
    const root = tempProject(NEXT)
    await runAdd(root, { agents: ['github-copilot'] })
    const fix = (): string | undefined => diagnose(root).findings.find(({ rule }) => rule === 'workflow/none')?.fix
    expect(diagnose(root).agents).toEqual(['github-copilot'])
    expect(fix()).toContain('koder has no workflows for github-copilot')

    await runAdd(root, { agents: ['codex'] })
    expect(diagnose(root).agents.sort()).toEqual(['codex', 'github-copilot'])
    expect(fix()).toBeUndefined()
  })

  // Continue had one until its project was abandoned. See docs/decisions.md.
  it.each(['continue', 'windsurf'])('%s gets AGENTS.md and the official skills', async (id) => {
    expect(findAdapter(id)).toBeUndefined()
    const root = tempProject(NEXT)
    const commands: Command[] = []
    const run = async (command: Command): Promise<number> => (commands.push(command), fakeSkills(root, command.args), 0)
    await runAdd(root, { agents: [id], skills: true, run })
    expect(commands.map(({ args }) => args.join(' '))).toEqual([expect.stringContaining(`--agent ${id} --project`)])
    const own = Object.keys(snapshot(root)).filter((path) => !path.startsWith('.agents/skills/next-'))
    expect(own.sort()).toEqual(['.gitignore', '.koder/harness.json', 'AGENTS.md', 'DESIGN.md', 'package.json'])

    const before = snapshot(root)
    await runAdd(root, { skills: true, run })
    expect(snapshot(root)).toEqual(before)
    expect(commands).toHaveLength(1)
  })

  it('does not read about workflows or MCP servers that it does not get', async () => {
    const root = tempProject(NEXT)
    await runAdd(root, { agents: ['github-copilot'] })
    expect(read(root, 'AGENTS.md')).not.toMatch(/`feature`|`leader`|workflow|MCP server/)
    expect(read(root, 'AGENTS.md')).toContain('Small changes need the checks above too.')

    // Hermes gets the workflows and has no MCP file.
    await runAdd(root, { agents: ['hermes-agent'] })
    expect(read(root, 'AGENTS.md')).toContain('Two workflows are installed')
    expect(read(root, 'AGENTS.md')).not.toContain('MCP server')

    // With an agent that has everything, the text is the usual one.
    await runAdd(root, { agents: ['codex'] })
    expect(read(root, 'AGENTS.md')).toContain('The `context7` MCP server can fetch it.')
    const before = snapshot(root)
    await runAdd(root)
    expect(snapshot(root)).toEqual(before)
  })

  it.each(presets.map((preset) => [preset.id, preset] as const))('leaves whole sentences in the instructions of %s', (_, preset) => {
    const project = readProject(tempProject())
    const lines = (mcp: boolean): string[] => agentsBlock(project, preset, { workflows: true, mcp }).split('\n')
    const full = lines(true)
    const short = lines(false)
    expect(short).toHaveLength(full.length)
    expect(short.join('\n')).not.toMatch(/The `[^`]+` MCP server/)
    for (const line of short.slice(short.indexOf('### Documentation') + 2)) expect(line).toMatch(/^- .*[.]$/)
    // What is left was already there, in the same order.
    const words = full.join(' ').split(' ')
    let from = 0
    for (const word of short.join(' ').split(' ')) {
      from = words.indexOf(word, from) + 1
      expect(from).toBeGreaterThan(0)
    }
  })
})

describe('formats', () => {
  it('antigravity-cli', async () => {
    const root = await equip('antigravity-cli')
    expect(frontmatter(root, '.agents/agents/spec-author.md')?.tools).toEqual(['read_file', 'send_message'])
    expect(frontmatter(root, '.agents/agents/reviewer.md')?.tools).toEqual(['read_file', 'send_message', 'run_command'])
    expect(frontmatter(root, '.agents/agents/implementer.md')).not.toHaveProperty('tools')
    expect(frontmatter(root, '.agents/rules/testing.md')).toMatchObject({ trigger: 'glob', globs: expect.stringContaining('**/*.test.*, ') })
    expect(json(root, '.agents/mcp_config.json').mcpServers.context7).toEqual({ serverUrl: CONTEXT7 })
    // Skills in .agents belong to many agents.
    expect(detected({ '.agents/skills/x/SKILL.md': 'x' })).toEqual([])
  })

  it('kiro-cli', async () => {
    const root = await equip('kiro-cli')
    expect(frontmatter(root, '.kiro/agents/spec-author.md')?.tools).toEqual(['read', 'web', '@mcp'])
    expect(frontmatter(root, '.kiro/agents/reviewer.md')?.tools).toEqual(['read', 'web', '@mcp', 'shell'])
    expect(frontmatter(root, '.kiro/skills/feature/SKILL.md')?.name).toBe('feature')
    expect(frontmatter(root, '.kiro/steering/testing.md')).toMatchObject({ inclusion: 'fileMatch', fileMatchPattern: expect.arrayContaining(['**/*.test.*']) })
    expect(json(root, '.kiro/settings/mcp.json').mcpServers.context7).toEqual({ url: CONTEXT7 })
  })

  it('qwen-code', async () => {
    const root = await equip('qwen-code')
    expect(frontmatter(root, '.qwen/agents/spec-author.md')?.disallowedTools).toEqual(['write_file', 'edit', 'notebook_edit', 'run_shell_command'])
    expect(frontmatter(root, '.qwen/agents/reviewer.md')?.disallowedTools).not.toContain('run_shell_command')
    expect(frontmatter(root, '.qwen/agents/implementer.md')).not.toHaveProperty('disallowedTools')
    expect(read(root, '.qwen/commands/feature.md')).toContain('Build this feature: {{args}}')
    expect(frontmatter(root, '.qwen/rules/testing.md')?.paths).toContain('**/*.test.*')
    expect(json(root, '.qwen/settings.json').mcpServers.context7).toEqual({ httpUrl: CONTEXT7 })
    expect(read(root, '.gitignore')).toContain('.qwen/QWEN.local.md')
    expect(detected({ 'QWEN.md': 'x' })).toEqual(['qwen-code'])
  })

  it('zed', async () => {
    const root = await equip('zed', { '.zed/settings.json': '{\n  // Ours\n  "tab_size": 2\n}\n' })
    const text = read(root, '.zed/settings.json')
    expect(text).toContain('// Ours')
    expect(text).toContain('"tab_size": 2')
    expect(text).toContain(`"url": "${CONTEXT7}"`)
    expect(detected({ '.zed/settings.json': '{ "tab_size": 2 }' })).toEqual([])
    expect(detected({ '.zed/settings.json': '{ "agent": {}, }' })).toEqual(['zed'])
    expect(detected({ '.zed/settings.json': '[' })).toEqual([])
  })

  it('mistral-vibe', async () => {
    const mine = '# Ours\nactive_model = "x"\n\n[[mcp_servers]]\nname = "context7"\ntransport = "stdio"\ncommand = "mine"\n'
    const root = await equip('mistral-vibe', { '.vibe/config.toml': mine })
    const text = read(root, '.vibe/config.toml')
    expect(text.startsWith(mine)).toBe(true)
    expect(parseToml(text).mcp_servers).toEqual([
      { name: 'context7', transport: 'stdio', command: 'mine' },
      expect.objectContaining({ name: 'next-devtools', transport: 'stdio', command: 'npx' }),
    ])
    const role = (name: string) => parseToml(read(root, `.vibe/agents/${name}.toml`))
    expect(role('spec-author')).toMatchObject({ agent_type: 'subagent', enabled_tools: expect.not.arrayContaining(['bash']) })
    expect(role('reviewer').enabled_tools).toContain('bash')
    expect(role('reviewer').enabled_tools).not.toContain('edit')
    expect(role('implementer')).not.toHaveProperty('enabled_tools')
  })

  it('reports broken MCP servers in the list of Vibe', () => {
    const root = tempProject({ '.vibe/config.toml': '[[mcp_servers]]\nname = "empty"\n\n[[mcp_servers]]\nname = "loose"\ncommand = "npx"\nargs = ["some-mcp"]\n' })
    const rules = diagnose(root).findings.filter(({ file }) => file === '.vibe/config.toml').map(({ rule }) => rule)
    expect(rules).toEqual(['mcp/invalid', 'mcp/unpinned'])
  })

  it('kimi-code-cli', async () => {
    const root = await equip('kimi-code-cli')
    expect(frontmatter(root, '.kimi-code/agents/spec-author.md')?.disallowedTools).toEqual(['Write', 'Edit', 'Bash'])
    expect(frontmatter(root, '.kimi-code/agents/reviewer.md')?.disallowedTools).toEqual(['Write', 'Edit'])
    expect(frontmatter(root, '.kimi-code/agents/implementer.md')).not.toHaveProperty('disallowedTools')
    // Without this variable, Kimi Code does not give AGENTS.md to the role.
    expect(read(root, '.kimi-code/agents/leader.md')).toContain('\n${base_prompt}\n')
    expect(json(root, '.kimi-code/mcp.json').mcpServers.context7).toEqual({ url: CONTEXT7 })
  })

  it('trae', async () => {
    const root = await equip('trae')
    expect(frontmatter(root, '.trae/agents/spec-author.md')?.disallowedTools).toBe('Write, Edit, Bash')
    expect(frontmatter(root, '.trae/agents/reviewer.md')?.disallowedTools).toBe('Write, Edit')
    expect(frontmatter(root, '.trae/commands/hotfix.md')?.name).toBe('hotfix')
    expect(frontmatter(root, '.trae/rules/testing.md')).toMatchObject({ alwaysApply: false, globs: expect.stringContaining('**/*.test.*,') })
    expect(json(root, '.trae/mcp.json').mcpServers.context7).toEqual({ url: CONTEXT7 })
  })

  it('codebuddy', async () => {
    const root = await equip('codebuddy')
    expect(frontmatter(root, '.codebuddy/agents/spec-author.md')?.disallowedTools).toEqual(['Write', 'Edit', 'MultiEdit', 'NotebookEdit', 'Bash', 'PowerShell'])
    expect(frontmatter(root, '.codebuddy/agents/reviewer.md')?.disallowedTools).not.toContain('Bash')
    expect(read(root, '.codebuddy/commands/feature.md')).toContain('Build this feature: $ARGUMENTS')
    expect(frontmatter(root, '.codebuddy/rules/testing.md')?.paths).toContain('**/*.test.*, ')
    expect(json(root, '.mcp.json').mcpServers.context7).toEqual({ type: 'http', url: CONTEXT7 })
    expect(read(root, '.gitignore')).toContain('.codebuddy/settings.local.json\nCODEBUDDY.local.md')
    // An empty CODEBUDDY.md would hide AGENTS.md.
    expect(existsSync(join(root, 'CODEBUDDY.md'))).toBe(false)
  })

  it('codebuddy imports AGENTS.md when the project has a CODEBUDDY.md', async () => {
    const files = { 'AGENTS.md': '# Ours\n', 'CODEBUDDY.md': '# Mine\n' }
    const unread = diagnose(tempProject(files)).findings.find(({ rule }) => rule === 'instructions/not-imported')
    expect(unread).toMatchObject({ file: 'CODEBUDDY.md', message: expect.stringContaining('CodeBuddy reads only CODEBUDDY.md') })

    const root = await equip('codebuddy', files)
    expect(read(root, 'CODEBUDDY.md')).toMatch(/^# Mine\n[\s\S]*@AGENTS\.md/)
    const before = snapshot(root)
    await runAdd(root)
    expect(snapshot(root)).toEqual(before)
  })
})
