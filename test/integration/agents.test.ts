import { beforeEach, describe, expect, it, vi } from 'vitest'
import { adapters, detectAgents, findAdapter } from '../../src/agents/index.js'
import { diagnose } from '../../src/doctor/index.js'
import { parseFrontmatter } from '../../src/lib/frontmatter.js'
import { readProject } from '../../src/lib/project.js'
import { read, runAdd, snapshot, tempProject } from '../helpers.js'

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
})
