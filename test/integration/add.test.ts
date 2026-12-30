import { chmodSync, existsSync, lstatSync, readdirSync, rmSync, symlinkSync } from 'node:fs'
import { join } from 'node:path'
import { parse as parseToml } from 'smol-toml'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { adapters } from '../../src/agents/index.js'
import type { Command } from '../../src/lib/exec.js'
import { parseFrontmatter } from '../../src/lib/frontmatter.js'
import { koderResult } from '../../scripts/generated.js'
import { fakeSkills, read, runAdd, snapshot, tempDir, tempProject, writeFiles } from '../helpers.js'

const ALL = adapters.map((adapter) => adapter.id)
const NEXT = {
  'package.json': JSON.stringify(
    { name: 'shop', scripts: { dev: 'next dev', build: 'next build', lint: 'eslint', test: 'vitest run' }, dependencies: { next: '16.0.0' }, devDependencies: { typescript: '^5' } },
    null,
    2,
  ),
  'pnpm-lock.yaml': '',
}

let output = ''
beforeEach(() => {
  output = ''
  vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
    output += String(chunk)
    return true
  })
})

describe('koder add', () => {
  it('equips an empty project for every supported agent, and a second run changes nothing', async () => {
    const root = tempProject()
    await runAdd(root, { agents: ALL })
    for (const adapter of adapters) {
      for (const piece of [adapter.roles, adapter.commands]) {
        if (!piece) continue
        const files = readdirSync(join(root, piece.dir))
        expect(files.length).toBeGreaterThan(0)
        for (const file of files) {
          const text = read(root, `${piece.dir}/${file}`)
          const data = piece.extension === '.toml' ? parseToml(text) : parseFrontmatter(text).data
          for (const field of piece.required) expect(data, `${piece.dir}/${file}`).toHaveProperty(field)
          expect(text).not.toContain('{{arguments}}')
        }
      }
    }
    expect(read(root, 'CLAUDE.md')).toContain('@AGENTS.md')

    const before = snapshot(root)
    await runAdd(root, { agents: ALL })
    expect(snapshot(root)).toEqual(before)
    expect(output).toContain('Everything is up to date.')
  })

  it('keeps the text of an existing AGENTS.md and documents the real scripts', async () => {
    const mine = '# Shop\n\nSells things.\n'
    const root = tempProject({ ...NEXT, 'AGENTS.md': mine, 'CLAUDE.md': '@AGENTS.md\n' })
    await runAdd(root)
    const text = read(root, 'AGENTS.md')
    expect(text.startsWith(mine)).toBe(true)
    expect(text).toContain('`pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`')
    expect(text).not.toContain('koder:todo')
    expect(JSON.parse(read(root, 'package.json')).scripts.typecheck).toBe('next typegen && tsc --noEmit')
    // AGENTS.md was already imported, so only DESIGN.md is added.
    expect(read(root, 'CLAUDE.md').match(/@AGENTS\.md/g)).toHaveLength(1)
    expect(read(root, 'CLAUDE.md')).toContain('@DESIGN.md')

    const before = snapshot(root)
    await runAdd(root)
    expect(snapshot(root)).toEqual(before)
  })

  it('writes nothing on a dry run', async () => {
    const root = tempProject(NEXT)
    const before = snapshot(root)
    await runAdd(root, { dryRun: true, yes: false, skills: true })
    expect(snapshot(root)).toEqual(before)
    expect(output).toContain('AGENTS.md')
    expect(output).toContain('npx --yes skills@1 add vercel/next.js')
  })

  it('detects the agents already in use', async () => {
    const root = tempProject({ '.cursor/rules/mine.mdc': 'x', 'opencode.json': '{}' })
    await runAdd(root)
    expect(existsSync(join(root, '.cursor/agents/leader.md'))).toBe(true)
    expect(existsSync(join(root, '.opencode/agents/leader.md'))).toBe(true)
    expect(existsSync(join(root, '.claude'))).toBe(false)
  })

  it('never installs CI', async () => {
    const root = tempProject(NEXT)
    await runAdd(root, { agents: ALL })
    // Only the folders of GitHub Copilot.
    expect(readdirSync(join(root, '.github')).sort()).toEqual(['agents', 'instructions'])
  })
})

describe('files that belong to the user', () => {
  const mine = '---\nname: reviewer\ndescription: My reviewer\n---\nMine\n'
  const conflicting = { '.claude/agents/reviewer.md': mine }

  it('aborts on conflict without writing anything', async () => {
    const root = tempProject(conflicting)
    const before = snapshot(root)
    await expect(runAdd(root)).rejects.toThrow(/\.claude\/agents\/reviewer\.md[\s\S]*Nothing was changed/)
    expect(snapshot(root)).toEqual(before)
  })

  it('--keep leaves the file alone and does not ask again', async () => {
    const root = tempProject(conflicting)
    await runAdd(root, { onConflict: 'keep' })
    expect(read(root, '.claude/agents/reviewer.md')).toBe(mine)
    const before = snapshot(root)
    await runAdd(root)
    expect(snapshot(root)).toEqual(before)
  })

  it('--force saves a backup first', async () => {
    const root = tempProject(conflicting)
    await runAdd(root, { onConflict: 'overwrite' })
    expect(read(root, '.claude/agents/reviewer.md')).not.toBe(mine)
    const [backup] = readdirSync(join(root, '.koder/backup/.claude/agents'))
    expect(read(root, `.koder/backup/.claude/agents/${backup}`)).toBe(mine)
    expect(read(root, '.gitignore')).toContain('.koder/backup/')
  })

  it('--force also replaces what an earlier --keep left alone, and saves a backup', async () => {
    const root = tempProject(conflicting)
    await runAdd(root, { onConflict: 'keep' })
    await runAdd(root, { onConflict: 'overwrite' })
    expect(read(root, '.claude/agents/reviewer.md')).not.toBe(mine)
    const [backup] = readdirSync(join(root, '.koder/backup/.claude/agents'))
    expect(read(root, `.koder/backup/.claude/agents/${backup}`)).toBe(mine)
    const before = snapshot(root)
    await runAdd(root, { onConflict: 'overwrite' })
    expect(snapshot(root)).toEqual(before)
  })

  it('--force replaces an edited block, but not the text around it', async () => {
    const root = tempProject()
    await runAdd(root)
    const official = read(root, 'AGENTS.md')
    writeFiles(root, { 'AGENTS.md': `${official.replace('### Limits', '### Our limits')}\nOur notes.\n` })
    await runAdd(root, { onConflict: 'overwrite' })
    expect(read(root, 'AGENTS.md')).toBe(`${official}\nOur notes.\n`)
  })

  it('--keep and --force together are an error', () => {
    const { status, stderr } = koderResult(['add', '--yes', '--keep', '--force'], tempProject())
    expect(status).toBe(2)
    expect(stderr).toContain('Use --keep or --force, not both.')
  })

  it('keeps later edits to koder files', async () => {
    const root = tempProject()
    await runAdd(root)
    const edited = `${read(root, '.claude/agents/leader.md')}\nOur own step.\n`
    writeFiles(root, { '.claude/agents/leader.md': edited })
    await runAdd(root)
    expect(read(root, '.claude/agents/leader.md')).toBe(edited)
  })

  it('updates koder content that nobody edited', async () => {
    const root = tempProject(NEXT)
    await runAdd(root)
    writeFiles(root, { 'package.json': read(root, 'package.json').replace('"eslint"', '"eslint", "test:e2e": "playwright test"') })
    await runAdd(root)
    expect(read(root, 'AGENTS.md')).toContain('pnpm test:e2e')
  })

  it('adds MCP servers next to the existing ones', async () => {
    const root = tempProject({ '.mcp.json': '{"mcpServers":{"mine":{"command":"x"},"context7":{"command":"custom"}}}' })
    await runAdd(root)
    expect(JSON.parse(read(root, '.mcp.json')).mcpServers).toEqual({ mine: { command: 'x' }, context7: { command: 'custom' } })
  })

  it('does not make a symlinked CLAUDE.md import itself', async () => {
    const root = tempProject({ 'AGENTS.md': '# Mine\n' })
    symlinkSync('AGENTS.md', join(root, 'CLAUDE.md'))
    await runAdd(root)
    expect(lstatSync(join(root, 'CLAUDE.md')).isSymbolicLink()).toBe(true)
    expect(read(root, 'AGENTS.md')).not.toContain('@AGENTS.md')
  })

  it('refuses to write through a symlink that leaves the project', async () => {
    const outside = tempDir()
    const root = tempProject()
    symlinkSync(outside, join(root, '.claude'))
    await expect(runAdd(root)).rejects.toThrow(/outside the project/)
    expect(readdirSync(outside)).toEqual([])
    expect(existsSync(join(root, 'AGENTS.md'))).toBe(false)
  })
})

describe('skills', () => {
  it('explains a file in the place of a folder', async () => {
    const root = tempProject({ '.claude': 'x' })
    await expect(runAdd(root)).rejects.toThrow('.claude/agents/leader.md needs a folder, but .claude is a file')
    expect(readdirSync(root)).toEqual(['.claude'])
    await expect(runAdd(join(root, '.claude'))).rejects.toThrow('is not a folder')
  })

  // Windows has no such permissions, and root can write anywhere.
  it.skipIf(process.platform === 'win32' || process.getuid?.() === 0)('writes nothing when one folder is read-only', async () => {
    const root = tempProject({ '.claude/x': '' })
    chmodSync(join(root, '.claude'), 0o555)
    try {
      await expect(runAdd(root)).rejects.toThrow('There is no permission to write .claude/')
      expect(readdirSync(root)).toEqual(['.claude'])
    } finally {
      chmodSync(join(root, '.claude'), 0o755)
    }
  })

  it('does not pass terminal escape codes from .gitignore', async () => {
    await runAdd(tempProject({ '.gitignore': '/[\u001b.]mcp.json\n' }))
    expect(output).toContain('Warning: The line "/[ .]mcp.json" in .gitignore')
    expect(output.includes('\u001b')).toBe(false)
  })

  it('delegates to "npx skills", once', async () => {
    const root = tempProject(NEXT)
    const commands: Command[] = []
    const run = async (command: Command): Promise<number> => {
      commands.push(command)
      fakeSkills(root, command.args)
      return 0
    }
    const options = { agents: ['claude-code', 'codex', 'windsurf'], skills: true, run }
    await runAdd(root, options)
    await runAdd(root, options)
    // One for Next.js and one for TypeScript, which the project declares.
    expect(commands).toHaveLength(2)
    expect(commands[0]!.command).toBe('npx')
    expect(commands[0]!.args.join(' ')).toContain('--agent claude-code codex windsurf --project --yes --no-telemetry')

    rmSync(join(root, '.claude/skills/next-dev-loop'), { recursive: true })
    await runAdd(root, options)
    expect(commands).toHaveLength(3)
    expect(commands[2]!.args.join(' ')).toContain('--skill next-dev-loop --agent claude-code --project')
  })

  it('reports a failed install', async () => {
    await expect(runAdd(tempProject(NEXT), { skills: true, run: async () => 3 })).rejects.toThrow(/skills failed: vercel\/next\.js \(exit code 3\), microsoft\/typescript-skills \(exit code 3\)/)
  })

  it('refuses agent ids that could be read as command options', async () => {
    await expect(runAdd(tempProject(), { agents: ['--global'] })).rejects.toThrow(/not a valid agent id/)
  })
})
