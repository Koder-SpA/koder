import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parse as parseToml } from 'smol-toml'
import { describe, expect, it } from 'vitest'
import { readBlock, withoutBlock, writeBlock } from '../../src/lib/block.js'
import { captureCommand, formatCommand, invocation } from '../../src/lib/exec.js'
import { parseFrontmatter, withFrontmatter } from '../../src/lib/frontmatter.js'
import { mergeJson, parseJsonc } from '../../src/lib/json.js'
import { nodeProblem, packageRoot } from '../../src/lib/package-info.js'
import { safePath } from '../../src/lib/paths.js'
import { readTextFile } from '../../src/lib/read.js'
import { hash, withoutComments } from '../../src/lib/text.js'
import { mergeTomlTables } from '../../src/lib/toml.js'

describe('managed block', () => {
  it('appends the block and keeps the user text', () => {
    const next = writeBlock('# Mine\n', 'rules', 'markdown', 'AGENTS.md')
    expect(next).toBe('# Mine\n\n<!-- koder:begin -->\nrules\n<!-- koder:end -->\n')
    expect(readBlock(next, 'markdown', 'AGENTS.md')).toBe('rules')
  })

  it('replaces only the block and is idempotent', () => {
    const first = writeBlock('before\n', 'one', 'markdown', 'AGENTS.md') + '\nafter\n'
    const second = writeBlock(first, 'two', 'markdown', 'AGENTS.md')
    expect(withoutBlock(second, 'markdown', 'AGENTS.md')).toBe(withoutBlock(first, 'markdown', 'AGENTS.md'))
    expect(readBlock(second, 'markdown', 'AGENTS.md')).toBe('two')
    expect(writeBlock(second, 'two', 'markdown', 'AGENTS.md')).toBe(second)
  })

  it('keeps CRLF line endings', () => {
    const next = writeBlock('a\r\nb\r\n', 'x\ny', 'hash', '.gitignore')
    expect(next).toBe('a\r\nb\r\n\r\n# koder:begin\r\nx\r\ny\r\n# koder:end\r\n')
    expect(hash(next)).toBe(hash(next.replaceAll('\r\n', '\n')))
  })

  it.each([
    '<!-- koder:begin -->\nno end',
    'no begin\n<!-- koder:end -->',
    '<!-- koder:end -->\n<!-- koder:begin -->',
    '<!-- koder:begin -->\n<!-- koder:end -->\n<!-- koder:begin -->\n<!-- koder:end -->',
  ])('refuses broken markers', (text) => {
    expect(() => writeBlock(text, 'x', 'markdown', 'AGENTS.md')).toThrow(/broken koder markers/)
  })

  it('ignores markers quoted in a sentence', () => {
    expect(readBlock('Use `<!-- koder:begin -->` to start.', 'markdown', 'README.md')).toBeNull()
  })
})

describe('mergeJson', () => {
  it('adds missing keys and never changes existing values', () => {
    const text = '{\n    "a": 1, // mine\n    "list": ["x"]\n}\n'
    const next = mergeJson(text, { a: 2, b: { c: true }, list: ['x', 'y'] }, 'f.json')
    expect(next).toContain('"a": 1, // mine')
    expect(parseJsonc(next).value).toEqual({ a: 1, b: { c: true }, list: ['x', 'y'] })
    expect(mergeJson(next, { a: 2, b: { c: true }, list: ['x', 'y'] }, 'f.json')).toBe(next)
  })

  it('keeps a user value of another type', () => {
    expect(mergeJson('{"mcpServers":null}', { mcpServers: { a: 1 } }, 'f.json')).toBe('{"mcpServers":null}')
  })

  it('refuses invalid JSON', () => {
    expect(() => mergeJson('{"a":', { b: 1 }, 'f.json')).toThrow(/f\.json is not a valid JSON object/)
  })
})

describe('mergeTomlTables', () => {
  const server = { docs: { url: 'https://example.com/mcp' } }

  it('appends missing tables, keeps comments and is idempotent', () => {
    const text = '# mine\nmodel = "x"\n\n[mcp_servers.other]\ncommand = "y"\n'
    const next = mergeTomlTables(text, 'mcp_servers', server, 'config.toml')
    expect(next.startsWith(text.trimEnd())).toBe(true)
    expect(parseToml(next)).toEqual({ model: 'x', mcp_servers: { other: { command: 'y' }, ...server } })
    expect(mergeTomlTables(next, 'mcp_servers', server, 'config.toml')).toBe(next)
  })

  it('refuses inline tables it cannot extend', () => {
    expect(() => mergeTomlTables('mcp_servers = { a = { url = "b" } }', 'mcp_servers', server, 'config.toml')).toThrow(/inline/)
  })
})

describe('frontmatter', () => {
  it('round-trips values that need quoting', () => {
    const data = { name: 'x', description: 'Use first: then stop' }
    expect(parseFrontmatter(withFrontmatter(data, 'Body'))).toEqual({ data, body: '\nBody\n', error: null })
  })

  it('tells repairable YAML from broken YAML', () => {
    const loose = parseFrontmatter('---\nname: x\ndescription: Use first: then stop\n---\nBody')
    expect(loose).toMatchObject({ data: { name: 'x', description: 'Use first: then stop' }, error: null })
    expect(loose.loose).toMatch(/Nested mappings/)
    expect(parseFrontmatter('---\ntools: [a\n---\nBody').error).toBeTruthy()
  })

  it('accepts files without frontmatter', () => {
    expect(parseFrontmatter('# Title\n\n---\n\ntext')).toMatchObject({ data: null, error: null })
  })
})

describe('safePath', () => {
  const root = mkdtempSync(join(tmpdir(), 'koder-paths-'))
  const outside = mkdtempSync(join(tmpdir(), 'koder-outside-'))
  mkdirSync(join(root, 'ok'))
  symlinkSync(outside, join(root, 'escape'))
  symlinkSync(join(root, 'nowhere'), join(root, 'broken'))

  it('allows new files inside the project', () => {
    expect(safePath(root, 'ok/new/file.md')).toBe(join(root, 'ok/new/file.md'))
  })

  it('refuses paths and symlinks that leave the project', () => {
    expect(() => safePath(root, '../x')).toThrow(/outside the project/)
    expect(() => safePath(root, 'escape/x')).toThrow(/outside the project/)
    expect(() => safePath(root, 'broken')).toThrow(/broken symlink/)
  })
})

describe('readTextFile', () => {
  const root = mkdtempSync(join(tmpdir(), 'koder-read-'))
  writeFileSync(join(root, 'file.md'), 'text')

  it('reads a file, also through a link', () => {
    symlinkSync(join(root, 'file.md'), join(root, 'link.md'))
    expect([readTextFile(join(root, 'file.md')), readTextFile(join(root, 'link.md'))]).toEqual(['text', 'text'])
  })

  it('answers null for what is not a file, or is too big', () => {
    mkdirSync(join(root, 'folder'))
    for (const path of ['missing.md', 'missing/file.md', 'file.md/inside.md', 'folder']) expect(readTextFile(join(root, path)), path).toBeNull()
    expect([readTextFile(join(root, 'file.md'), 4), readTextFile(join(root, 'file.md'), 3)]).toEqual(['text', null])
  })

  // Windows has no named pipes in folders.
  it.skipIf(process.platform === 'win32')('does not wait for a named pipe', () => {
    execFileSync('mkfifo', [join(root, 'pipe.md')])
    expect(readTextFile(join(root, 'pipe.md'))).toBeNull()
  })
})

it('removes every comment, also one that appears when another is removed', () => {
  expect(withoutComments('a <!-- b\nc --> d')).toBe('a  d')
  expect(withoutComments('a <!-<!-- b -->- c --> d')).toBe('a  d')
  expect(withoutComments('a <!-- never closed')).toBe('a <!-- never closed')
})

it('explains that Node.js is too old', () => {
  const minimum = JSON.parse(readFileSync(join(packageRoot(), 'package.json'), 'utf8')).engines.node.slice(2)
  for (const version of ['20.12.0', '20.20.2', '22.9.0']) expect(nodeProblem(version)).toContain(`Node.js ${minimum} or newer is required, and this is ${version}`)
  for (const version of [minimum, '22.100.0', '24.0.0', '26.13.0']) expect(nodeProblem(version)).toBeNull()
})

it('quotes the arguments for the shell of Windows, which gets one line', () => {
  expect(invocation('npx', ['--yes', 'a b'], false)).toEqual(['npx', ['--yes', 'a b']])
  expect(invocation('npx', ['--yes', 'skills@1', '--type=x', 'a b', 'x&y', ''], true)).toEqual(['npx --yes skills@1 --type=x "a b" "x&y" ""', []])
  expect(invocation('C:\\Program Files\\tool.exe', ['a b\\', 'say "hi" now'], true)).toEqual(['"C:\\Program Files\\tool.exe" "a b\\\\" "say ""hi"" now"', []])
})

it('passes each argument as it is, on every system', async () => {
  const args = ['plain', '--type=x', 'a b', 'x&y', 'a|b', 'a>b', '^1.0', 'a b\\', '']
  const { code, output } = await captureCommand({ command: process.execPath, args: ['-e', 'console.log(JSON.stringify(process.argv.slice(1)))', '--', ...args], cwd: tmpdir() })
  expect([code, JSON.parse(output)]).toEqual([0, args])
})

it('formats commands so they can be copied', () => {
  expect(formatCommand({ command: 'npx', args: ['a', 'b c'] })).toBe('npx a "b c"')
})
