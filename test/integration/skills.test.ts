import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import * as clack from '@clack/prompts'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { create } from '../../src/commands/new.js'
import { chooseSkills, parseKinds } from '../../src/commands/skills.js'
import { diagnose } from '../../src/doctor/index.js'
import { kindOf, listCommand, parseSkillList, sourceOf } from '../../src/harness/skills.js'
import { captureCommand, type Captured, type Command } from '../../src/lib/exec.js'
import { packageRoot } from '../../src/lib/package-info.js'
import { presets } from '../../src/presets/index.js'
import { nestjs } from '../../src/presets/nestjs.js'
import { fakeSkills, read, runAdd, snapshot, tempDir, tempProject, writeFiles } from '../helpers.js'
import { judge, type Reading, type Verdict } from '../sources.js'

vi.mock('@clack/prompts', async (original) => ({
  ...(await original<typeof clack>()),
  intro: vi.fn<typeof clack.intro>(),
  multiselect: vi.fn<typeof clack.multiselect>(),
  groupMultiselect: vi.fn<typeof clack.groupMultiselect>(),
  confirm: vi.fn<typeof clack.confirm>(),
}))

/** Real output of `npx skills add nestjs/agent-skills --list`, with its spinner and colors. */
const LIST = readFileSync(join(packageRoot(), 'test/fixtures/skills-list.txt'), 'utf8')
const NEST = { 'package.json': JSON.stringify({ name: 'api', dependencies: { '@nestjs/core': '12' } }) }

let output = ''
let commands: Command[] = []
const capture = async (): Promise<Captured> => ({ code: 0, output: LIST })
const offline = async (): Promise<Captured> => ({ code: 1, output: '■  Failed to clone repository' })
const runIn = (root: string) => async (command: Command): Promise<number> => {
  commands.push(command)
  if (command.args.includes('skills@1')) fakeSkills(root, command.args)
  return 0
}
/** Answers the next question about agents. */
const pickAgents = (ids: string[]): void => void vi.mocked(clack.multiselect).mockResolvedValueOnce(ids)
/** Answers the next list of skills. */
const pick = (names: string[]): void => void vi.mocked(clack.groupMultiselect).mockResolvedValueOnce(names)
const manifest = (root: string): { skills: unknown } => JSON.parse(read(root, '.koder/harness.json'))

function terminal(value: boolean): void {
  Object.defineProperty(process.stdin, 'isTTY', { value, configurable: true })
  Object.defineProperty(process.stdout, 'isTTY', { value, configurable: true })
}

beforeEach(() => {
  output = ''
  commands = []
  terminal(true)
  vi.mocked(clack.multiselect).mockReset()
  vi.mocked(clack.groupMultiselect).mockReset()
  vi.mocked(clack.confirm).mockReset().mockResolvedValue(true)
  vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
    output += String(chunk)
    return true
  })
})
afterEach(() => terminal(false))

describe('the list of the source', () => {
  it('reads names and descriptions from the real output', () => {
    const skills = parseSkillList(LIST)
    expect(skills.map(({ name }) => name)).toEqual(['nestjs', 'nestjs-auth', 'nestjs-data', 'nestjs-feature', 'nestjs-production', 'nestjs-testing'])
    expect(skills[0]!.description).toMatch(/^NestJS, the TypeScript framework/)
  })

  it('drops names that could be read as command options and removes control characters', () => {
    const skills = parseSkillList('Available Skills\n│    --global\n│    a; rm\n│    good\n│      Be\u0007ll\n│    good\n')
    expect(skills).toEqual([{ name: 'good', description: 'Bell' }])
    expect(parseSkillList('something else')).toEqual([])
  })
})

describe('koder skills', () => {
  it('preselects the list of koder, shows the command, and installs only the choice', async () => {
    const root = tempProject({ ...NEST, 'CLAUDE.md': 'x' })
    pick(['nestjs-auth', 'nestjs'])
    await chooseSkills({ path: root, dryRun: false, capture, run: runIn(root) })
    const [question] = vi.mocked(clack.groupMultiselect).mock.calls[0]!
    expect(question.initialValues).toEqual(nestjs.skills[0]!.names)
    expect(commands).toHaveLength(1)
    expect(commands[0]!.args.join(' ')).toBe('--yes skills@1 add nestjs/agent-skills --skill nestjs nestjs-auth --agent claude-code --project --yes --no-telemetry')
    expect(output).toContain('Then runs')
    expect(output).toContain('https://github.com/nestjs/agent-skills')
    expect(manifest(root).skills).toEqual({ names: ['nestjs', 'nestjs-auth'], agents: ['claude-code'], chosen: ['nestjs', 'nestjs-auth'] })
    // Without the harness, doctor must not report its files as deleted.
    expect(diagnose(root).findings.filter(({ rule }) => rule === 'harness/missing')).toEqual([])

    const before = snapshot(root)
    pick(['nestjs', 'nestjs-auth'])
    await chooseSkills({ path: root, dryRun: false, capture, run: runIn(root) })
    expect(vi.mocked(clack.groupMultiselect).mock.calls[1]![0].initialValues).toEqual(['nestjs', 'nestjs-auth'])
    expect(commands).toHaveLength(1)
    expect(snapshot(root)).toEqual(before)

    // `koder add` follows the choice and does not bring the others back.
    await runAdd(root, { skills: true, run: runIn(root) })
    expect(commands).toHaveLength(1)
    expect(manifest(root).skills).toMatchObject({ chosen: ['nestjs', 'nestjs-auth'] })
  })

  it('writes nothing when the plan is refused, cancelled or a dry run', async () => {
    const root = tempProject({ ...NEST, 'CLAUDE.md': 'x' })
    const before = snapshot(root)
    const options = { path: root, dryRun: false, capture, run: runIn(root) }
    pick(['nestjs'])
    vi.mocked(clack.confirm).mockResolvedValueOnce(false)
    await chooseSkills(options)
    pick(['nestjs'])
    await chooseSkills({ ...options, dryRun: true })
    vi.mocked(clack.groupMultiselect).mockResolvedValueOnce(clack.CANCEL_SYMBOL)
    await expect(chooseSkills(options)).rejects.toMatchObject({ exitCode: 130 })
    expect(commands).toEqual([])
    expect(snapshot(root)).toEqual(before)
  })

  it('falls back to the list of koder without a connection, and says so', async () => {
    const root = tempProject({ ...NEST, 'CLAUDE.md': 'x' })
    await chooseSkills({ path: root, dryRun: false, capture: offline, run: runIn(root) })
    expect(clack.groupMultiselect).not.toHaveBeenCalled()
    expect(output).toContain('could not read nestjs/agent-skills')
    expect(commands[0]!.args).toEqual(expect.arrayContaining(nestjs.skills[0]!.names))
    expect(manifest(root).skills).not.toHaveProperty('chosen')
  })

  it('never replaces a skill that came from somewhere else', async () => {
    const mine = '---\nname: nestjs\ndescription: Mine.\n---\n'
    const root = tempProject({ ...NEST, '.claude/skills/nestjs/SKILL.md': mine })
    pick(['nestjs', 'nestjs-auth'])
    await chooseSkills({ path: root, agents: ['claude-code', 'codex'], dryRun: false, capture, run: runIn(root) })
    expect(commands[0]!.args.join(' ')).toContain('--skill nestjs-auth --agent')
    expect(read(root, '.claude/skills/nestjs/SKILL.md')).toBe(mine)
    expect(output).toContain('Kept: nestjs')
    expect(manifest(root).skills).toMatchObject({ names: ['nestjs-auth'] })
  })

  it('explains how to remove a skill that is no longer chosen', async () => {
    const root = tempProject({ ...NEST, 'CLAUDE.md': 'x' })
    pick(['nestjs', 'nestjs-auth'])
    await chooseSkills({ path: root, dryRun: false, capture, run: runIn(root) })
    pick(['nestjs'])
    await chooseSkills({ path: root, dryRun: false, capture, run: runIn(root) })
    expect(output).toContain('npx skills remove nestjs-auth')
    expect(existsSync(join(root, '.agents/skills/nestjs-auth'))).toBe(true)
    expect(manifest(root).skills).toMatchObject({ chosen: ['nestjs'] })
  })

  it('has nothing to choose without an official source', async () => {
    const root = tempProject({ 'package.json': '{"dependencies":{"astro":"5"}}' })
    const before = snapshot(root)
    await chooseSkills({ path: root, dryRun: false, capture, run: runIn(root) })
    expect(output).toContain('Astro has no official skills')
    expect(snapshot(root)).toEqual(before)
  })

  it('stops without a terminal instead of waiting', async () => {
    terminal(false)
    const root = tempProject(NEST)
    await expect(chooseSkills({ path: root, dryRun: false, capture })).rejects.toMatchObject({ exitCode: 2 })
    await expect(runAdd(root, { pickSkills: true })).rejects.toThrow(/needs a terminal/)
    await expect(create({ cwd: tempDir(), yes: true, dryRun: false, skills: true, skipInstall: true, pickSkills: true })).rejects.toThrow(/needs a terminal/)
  })
})

describe('--pick-skills', () => {
  it('saves the choice together with the harness', async () => {
    const root = tempProject({ ...NEST, 'CLAUDE.md': 'x' })
    pickAgents(['claude-code'])
    pick([])
    await runAdd(root, { yes: false, skills: true, pickSkills: true, capture, run: runIn(root) })
    expect(commands).toEqual([])
    expect(existsSync(join(root, '.claude/agents/leader.md'))).toBe(true)
    expect(manifest(root).skills).toMatchObject({ chosen: [] })
    // Choosing none is a decision, so doctor does not ask for skills.
    expect(diagnose(root).findings.map(({ rule }) => rule)).not.toContain('skills/none')
  })

  it('asks everything before the generator runs', async () => {
    const cwd = tempDir()
    const options = { cwd, framework: 'nestjs', name: 'api', agents: ['claude-code'], yes: false, dryRun: false, skills: true, skipInstall: true, pickSkills: true, capture, run: runIn(cwd) }
    pick(['nestjs'])
    vi.mocked(clack.confirm).mockResolvedValueOnce(false)
    await create(options)
    expect(output).toContain('@nestjs/cli@latest new api')
    expect(output).toContain('--skill nestjs --agent claude-code')
    vi.mocked(clack.groupMultiselect).mockResolvedValueOnce(clack.CANCEL_SYMBOL)
    await expect(create(options)).rejects.toMatchObject({ exitCode: 130 })
    expect(commands).toEqual([])
    expect(existsSync(join(cwd, 'api'))).toBe(false)
  })
})

it('doctor accepts a chosen skill whose name looks like another framework', () => {
  const skill = { '.claude/skills/expo-thing/SKILL.md': '---\nname: expo-thing\ndescription: Something.\n---\n' }
  const chosen = { '.koder/harness.json': JSON.stringify({ schema: 1, preset: 'nestjs', agents: [], skills: { names: [], agents: [], chosen: ['expo-thing'] }, files: {} }) }
  const rules = (root: string): string[] => diagnose(root).findings.map(({ rule }) => rule)
  expect(rules(tempProject({ ...NEST, ...skill }))).toEqual(expect.arrayContaining(['skills/unrelated', 'skills/no-framework']))
  expect(rules(tempProject({ ...NEST, ...skill, ...chosen }))).not.toEqual(expect.arrayContaining(['skills/unrelated']))
  expect(rules(tempProject({ ...NEST, ...skill, ...chosen }))).not.toEqual(expect.arrayContaining(['skills/no-framework']))
})

describe('several sources', () => {
  const nest = (extra: string[]): Record<string, string> => ({ 'package.json': JSON.stringify({ name: 'api', dependencies: { '@nestjs/core': '12' }, devDependencies: Object.fromEntries(extra.map((name) => [name, '*'])) }), 'CLAUDE.md': 'x' })
  const vue = (dependencies: string[]): Record<string, string> => ({ 'package.json': JSON.stringify({ name: 'web', dependencies: Object.fromEntries(dependencies.map((name) => [name, '*'])) }) })
  const lists: Record<string, string> = {
    'nestjs/agent-skills': LIST,
    'microsoft/typescript-skills': 'Available Skills\n│    typescript-strict\n│      Strict.\n│    typescript-update\n│    typescript-publish-types\n',
    'microsoft/playwright-cli': 'Available Skills\n│    dev\n│    playwright-cli\n',
  }
  const sourceIn = (command: Command): string => command.args[command.args.indexOf('add') + 1]!
  const each = async (command: Command): Promise<Captured> => ({ code: 0, output: lists[sourceIn(command)] ?? '' })
  const installed = (): string[] => commands.map(({ args }) => args.slice(args.indexOf('add') + 1, args.indexOf('--agent')).join(' '))
  const TYPESCRIPT = 'microsoft/typescript-skills --skill typescript-strict'

  it.each<[string, Record<string, string>, string[]]>([
    ['Vue without tools', vue(['vue']), []],
    ['TypeScript', vue(['vue', 'typescript']), [TYPESCRIPT]],
    ['the test runner of Playwright', vue(['@playwright/test']), ['microsoft/playwright-cli --skill playwright-cli']],
    ['the library of Playwright', vue(['playwright']), ['microsoft/playwright-cli --skill playwright-cli']],
    ['Vue with Nuxt UI', vue(['vue', '@nuxt/ui']), ['nuxt/ui --skill nuxt-ui']],
    ['Nuxt with everything', vue(['nuxt', '@nuxt/ui', 'typescript', 'playwright']), ['nuxt/ui --skill nuxt-ui', TYPESCRIPT, 'microsoft/playwright-cli --skill playwright-cli']],
    ['Nuxt alone', vue(['nuxt']), []],
    ['Go with a package.json for its tools', { 'go.mod': 'module x\n', ...vue(['typescript']) }, []],
  ])('installs only what a project declares: %s', async (_, files, expected) => {
    const root = tempProject(files)
    await runAdd(root, { skills: true, run: runIn(root) })
    expect(installed()).toEqual(expected)
    // Every command is in the plan, before any of them runs.
    const plan = output.slice(0, output.indexOf('$ npx'))
    for (const source of expected) expect(plan).toContain(source.split(' ')[0])
    await runAdd(root, { skills: true, run: runIn(root) })
    expect(commands).toHaveLength(expected.length)
  })

  it('offers all of them together, and installs each choice from its own source', async () => {
    const root = tempProject(nest(['typescript', '@playwright/test']))
    pick(['nestjs-auth', 'typescript-strict'])
    await chooseSkills({ path: root, dryRun: false, capture: each, run: runIn(root) })
    const [question] = vi.mocked(clack.groupMultiselect).mock.calls[0]!
    const values = Object.values(question.options).flat().map(({ value }) => value)
    expect(values).toEqual(expect.arrayContaining(['nestjs', 'typescript-strict', 'playwright-cli']))
    // The first one maintains playwright-cli, and the others run packages of third parties.
    for (const name of ['dev', 'typescript-update', 'typescript-publish-types']) expect(values).not.toContain(name)
    expect(question.initialValues).toEqual([...nestjs.skills[0]!.names, 'typescript-strict', 'playwright-cli'])
    expect(installed()).toEqual(['nestjs/agent-skills --skill nestjs-auth', TYPESCRIPT])
    expect(manifest(root).skills).toMatchObject({ chosen: ['nestjs-auth', 'typescript-strict'], names: ['nestjs-auth', 'typescript-strict'] })
  })

  it('keeps the choice of a source that cannot be read', async () => {
    const root = tempProject(nest(['typescript']))
    const partly = async (command: Command): Promise<Captured> => (sourceIn(command) === 'nestjs/agent-skills' ? each(command) : offline())
    pick(['nestjs'])
    await chooseSkills({ path: root, dryRun: false, capture: partly, run: runIn(root) })
    expect(output).toContain('could not read microsoft/typescript-skills')
    expect(manifest(root).skills).toMatchObject({ chosen: ['nestjs', 'typescript-strict'] })
  })

  it('makes a choice wait for its package', async () => {
    const chosen = { '.koder/harness.json': JSON.stringify({ schema: 1, preset: 'nestjs', agents: ['claude-code'], skills: { names: [], agents: [], chosen: ['nestjs', 'typescript-strict'] }, files: {} }) }
    const root = tempProject({ ...nest([]), ...chosen })
    pick(['nestjs'])
    await chooseSkills({ path: root, dryRun: false, capture: each, run: runIn(root) })
    expect(installed()).toEqual(['nestjs/agent-skills --skill nestjs'])
    expect(manifest(root).skills).toMatchObject({ chosen: ['nestjs', 'typescript-strict'] })
    writeFiles(root, nest(['typescript']))
    await runAdd(root, { skills: true, run: runIn(root) })
    expect(installed()[1]).toBe('microsoft/typescript-skills --skill typescript-strict')
  })

  it('installs the others when one fails, and retries only that one', async () => {
    const root = tempProject(nest(['typescript', 'playwright']))
    const options = { agents: ['claude-code', 'windsurf'], skills: true }
    const flaky = async (command: Command): Promise<number> => (sourceIn(command) === 'microsoft/typescript-skills' ? 1 : runIn(root)(command))
    await expect(runAdd(root, { ...options, run: flaky })).rejects.toThrow(/failed: microsoft\/typescript-skills \(exit code 1\)\. The harness is in place/)
    expect(installed().map((text) => text.split(' ')[0])).toEqual(['nestjs/agent-skills', 'microsoft/playwright-cli'])
    expect(manifest(root).skills).toMatchObject({ names: [...nestjs.skills[0]!.names, 'playwright-cli'].sort(), agents: [] })
    await runAdd(root, { ...options, run: runIn(root) })
    expect(installed()).toContain(TYPESCRIPT)
    expect(manifest(root).skills).toMatchObject({ agents: ['claude-code', 'windsurf'] })
    const total = commands.length
    await runAdd(root, { ...options, run: runIn(root) })
    expect(commands).toHaveLength(total)
  })

  it('stops at once after Ctrl+C', async () => {
    const run = vi.fn<(command: Command) => Promise<number>>(async () => 130)
    await expect(runAdd(tempProject(nest(['typescript'])), { skills: true, run })).rejects.toMatchObject({ exitCode: 130 })
    expect(run).toHaveBeenCalledTimes(1)
  })

  it('says in koder new which ones depend on the generator', async () => {
    await create({ cwd: tempDir(), framework: 'react', name: 'web', agents: ['claude-code'], yes: true, dryRun: true, skills: true, skipInstall: true })
    expect(output).toMatch(/add microsoft\/typescript-skills .*\(only with typescript\)/)
    expect(output).toMatch(/add microsoft\/playwright-cli .*\(only with @playwright\/test or playwright\)/)
  })

  it('doctor names them, and does not ask a project for them', () => {
    const fix = (files: Record<string, string>): string | undefined => diagnose(tempProject(files)).findings.find(({ rule }) => rule === 'skills/none')?.fix
    expect(fix(nest(['typescript']))).toContain('microsoft/typescript-skills')
    expect(fix(nest([]))).not.toContain('microsoft')
    expect(fix(vue(['vue', 'typescript']))).toBeUndefined()
    const skill = (name: string): Record<string, string> => ({ [`.claude/skills/${name}/SKILL.md`]: `---\nname: ${name}\ndescription: x\n---\n` })
    const rules = diagnose(tempProject({ ...nest(['typescript']), ...skill('typescript-strict') })).findings.map(({ rule }) => rule)
    expect(rules).toContain('skills/no-framework')
    expect(rules).not.toContain('skills/unrelated')
  })
})

describe('kinds of skills', () => {
  const NEXT = { 'package.json': JSON.stringify({ name: 'shop', dependencies: { next: '16' }, devDependencies: { typescript: '6' } }), 'CLAUDE.md': 'x' }
  const VERCEL = ['vercel-composition-patterns', 'vercel-react-best-practices', 'vercel-react-view-transitions']
  const PROJECT = ['next-bundle-optimizer', 'next-dev-loop', 'next-performance']
  const list = (names: string[]): string => `Available Skills\n${names.map((name) => `│    ${name}\n│      Text.\n`).join('')}`
  const LISTS: Record<string, string> = {
    'vercel/next.js': list([...PROJECT, 'next-cache-components-adoption']),
    'vercel-labs/agent-skills': list(['deploy-to-vercel', 'vercel-cli-with-tokens', 'vercel-optimize', 'vercel-react-native-skills', 'web-design-guidelines', 'writing-guidelines', ...VERCEL]),
    'microsoft/typescript-skills': list(['typescript-strict', 'typescript-update']),
  }
  const each = async ({ args }: Command): Promise<Captured> => ({ code: 0, output: LISTS[args[args.indexOf('add') + 1]!] ?? '' })
  const sourcesOf = (): string[] => commands.map(({ args }) => args[args.indexOf('add') + 1]!)

  it('shows one group for each, with its publisher, and leaves the company off', async () => {
    const root = tempProject(NEXT)
    pick(PROJECT)
    await chooseSkills({ path: root, dryRun: false, capture: each, run: runIn(root) })
    const [{ options, initialValues }] = vi.mocked(clack.groupMultiselect).mock.calls[0]!
    expect(Object.fromEntries(Object.entries(options).map(([title, items]) => [title, items.map(({ value }) => value).sort()]))).toEqual({
      'Of the project itself (vercel/next.js)': [...PROJECT, 'next-cache-components-adoption'].sort(),
      'Of Vercel, the company that owns Next.js (vercel-labs/agent-skills)': VERCEL,
      'By dependency (microsoft/typescript-skills)': ['typescript-strict'],
    })
    expect([...(initialValues as string[])].sort()).toEqual([...PROJECT, 'typescript-strict'])
  })

  it('installs the skills of the company only when someone asks for them', async () => {
    const root = tempProject(NEXT)
    await runAdd(root, { skills: true, run: runIn(root) })
    expect(sourcesOf()).toEqual(['vercel/next.js', 'microsoft/typescript-skills'])
    expect(output).not.toContain('vercel-labs')

    await runAdd(root, { skills: true, kinds: ['project', 'company', 'dependency'], run: runIn(root) })
    expect(commands[2]!.args.join(' ')).toContain(`add vercel-labs/agent-skills --skill ${VERCEL.join(' ')} --agent`)
    expect(output).toContain('https://github.com/vercel-labs/agent-skills, of Vercel, the company that owns Next.js')
    // It is a choice like the one of the selector, so the next run follows it. The one of Playwright waits for its package.
    expect(manifest(root).skills).toMatchObject({ chosen: [...PROJECT, 'playwright-cli', 'typescript-strict', ...VERCEL] })
    await runAdd(root, { skills: true, run: runIn(root) })
    expect(commands).toHaveLength(3)
  })

  it.each(presets.filter(({ id }) => id !== 'nextjs').map(({ id }) => id))('offers no skills of a company in %s', (id) => {
    expect(presets.find((preset) => preset.id === id)!.skills.filter(({ company }) => company)).toEqual([])
  })

  it('installs only for the agents of --agent, even when the project has more', async () => {
    const root = tempProject(NEST)
    await runAdd(root, { agents: ['claude-code', 'codex'] })
    const agents = (): string => commands.at(-1)!.args.join(' ').replace(/.*--agent (.*?) --.*/, '$1')
    await chooseSkills({ path: root, agents: ['claude-code'], dryRun: false, kinds: ['project'], yes: true, run: runIn(root) })
    expect(agents()).toBe('claude-code')
    expect(JSON.parse(read(root, '.koder/harness.json')).agents).toEqual(['claude-code', 'codex'])

    // Without the flag, it still covers all of them.
    writeFiles(root, { '.koder/harness.json': read(root, '.koder/harness.json').replace('"codex"\n  ]', '"codex",\n    "windsurf"\n  ]') })
    await chooseSkills({ path: root, dryRun: false, kinds: ['project'], yes: true, run: runIn(root) })
    expect(agents()).toBe('windsurf')
    const recorded = manifest(root)
    await chooseSkills({ path: root, agents: ['codex'], dryRun: false, kinds: ['project'], yes: true, run: runIn(root) })
    expect(manifest(root)).toEqual(recorded)
  })

  it('needs no terminal in koder skills when the kinds and --yes are given', async () => {
    terminal(false)
    const root = tempProject(NEXT)
    await chooseSkills({ path: root, dryRun: false, kinds: ['company'], yes: true, run: runIn(root) })
    expect(sourcesOf()).toEqual(['vercel-labs/agent-skills'])
    await expect(chooseSkills({ path: root, dryRun: false, kinds: ['company'], run: runIn(root) })).rejects.toThrow(/needs a terminal/)
  })

  it('shows them in koder new before the generator runs', async () => {
    const options = { cwd: tempDir(), framework: 'nextjs', name: 'web', agents: ['claude-code'], yes: true, dryRun: true, skills: true, skipInstall: true }
    await create(options)
    expect(output).not.toContain('vercel-labs')
    await create({ ...options, kinds: ['company'] })
    expect(output).toMatch(/add vercel-labs\/agent-skills .*\(of Vercel, the company that owns Next\.js\)/)
  })

  it('stops at a kind that does not exist or has nothing', async () => {
    expect(parseKinds(['company,project', 'project'])).toEqual(['project', 'company'])
    expect(() => parseKinds(['official'])).toThrow(/does not accept "official". Use project, company, dependency/)
    expect(() => parseKinds([''])).toThrow(/does not accept/)
    const root = tempProject({ ...NEST })
    const before = snapshot(root)
    await expect(runAdd(root, { skills: true, kinds: ['company'], run: runIn(root) })).rejects.toThrow(/no skills of the kind company for NestJS/)
    expect(snapshot(root)).toEqual(before)
    await runAdd(root, { skills: true, kinds: ['project', 'company'], run: runIn(root) })
    expect(output).toContain('Note: koder has no skills of the kind company for NestJS')
  })

  it('doctor names the source and does not lower the score', () => {
    const report = (files: Record<string, string>): ReturnType<typeof diagnose> => diagnose(tempProject(files))
    expect(report(NEXT).findings.find(({ rule }) => rule === 'skills/none')?.fix).toContain('Vercel has more in vercel-labs/agent-skills')
    const skill = (name: string): Record<string, string> => ({ [`.claude/skills/${name}/SKILL.md`]: `---\nname: ${name}\ndescription: x\n---\n` })
    const own = report({ ...NEXT, ...skill('next-dev-loop') })
    expect(own.findings.filter(({ rule }) => rule.startsWith('skills/'))).toEqual([])
    expect(report({ ...NEXT, ...skill('next-dev-loop'), ...skill(VERCEL[0]!) }).score).toBe(own.score)
  })
})

describe('the sources of every preset', () => {
  it('own different names, so each skill has one source', () => {
    for (const { id, skills } of presets) {
      expect(skills.filter((item) => kindOf(item) === 'project').length, id).toBeLessThanOrEqual(1)
      for (const item of skills) for (const name of item.names) expect(sourceOf(skills, name), `${id}: ${name}`).toBe(item)
    }
  })
})

describe('the verdict about a real source', () => {
  it.each<[string, Reading, Verdict['state']]>([
    ['publishes everything', { code: 0, output: LIST, page: 200 }, 'fine'],
    ['renamed a skill', { code: 0, output: 'Available Skills\n│    other\n', page: 200 }, 'wrong'],
    ['prints another format', { code: 0, output: 'New format', page: 200 }, 'wrong'],
    ['has no skills', { code: 1, output: 'No skills found', page: 200 }, 'wrong'],
    ['is gone', { code: 1, output: 'Failed to clone repository', page: 404 }, 'wrong'],
    ['does not answer', { code: 1, output: '', page: null }, 'unreachable'],
    ['has an outage', { code: 1, output: 'Failed to clone repository', page: 503 }, 'unreachable'],
    ['limits the requests', { code: 1, output: 'Failed to clone repository', page: 429 }, 'unreachable'],
  ])('that %s', (_, reading, state) => {
    expect(judge(reading, ['nestjs']).state).toBe(state)
  })
})

// Reads the real repositories, so it needs the network. Set KODER_OFFLINE=1 to skip it.
describe.skipIf(process.env.KODER_OFFLINE)('official source', { timeout: 200_000 }, () => {
  const sources = [...new Map(presets.flatMap(({ skills }) => skills).map((item) => [item.source, item])).values()]
  const verdicts: Verdict[] = []
  const within = (seconds: number, reading: Promise<Captured>): Promise<Captured> =>
    Promise.race([reading, new Promise<Captured>((resolve) => setTimeout(() => resolve({ code: 1, output: 'timeout' }), seconds * 1000).unref())])
  const status = (url: string): Promise<number | null> =>
    fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(10_000) }).then((response) => response.status, () => null)

  // A source that does not answer is skipped with its reason, and not failed. test/sources.ts decides which case it is.
  it.concurrent.for(sources)('$source publishes what koder recommends', async ({ source, names }, { skip }) => {
    let verdict: Verdict = { state: 'unreachable', reason: '' }
    for (let attempt = 0; attempt < 2 && verdict.state === 'unreachable'; attempt++) {
      const captured = await within(75, captureCommand(listCommand(source, tempDir(), false)))
      verdict = judge({ ...captured, page: captured.code === 0 ? 200 : await status(`https://github.com/${source}`) }, names)
    }
    verdicts.push(verdict)
    if (verdict.state === 'unreachable') skip(`${source} could not be read: ${verdict.reason}`)
    if (verdict.state === 'wrong') throw new Error(`${source}: ${verdict.reason}`)
  })

  // If the command itself stops working, every source looks unreachable. Git is checked because its service can fail while the page works.
  it('can read at least one source while GitHub and npm answer', async ({ skip }) => {
    if (verdicts.some(({ state }) => state !== 'unreachable')) return
    const git = await within(20, captureCommand({ command: 'git', args: ['ls-remote', '--heads', `https://github.com/${sources[0]!.source}`], cwd: tempDir(), env: { GIT_TERMINAL_PROMPT: '0' } }))
    const npm = await status('https://registry.npmjs.org/skills')
    if (git.code !== 0 || npm !== 200) skip(`Git ${git.code === 0 ? 'works' : 'cannot reach GitHub'}, and npm answers ${npm}`)
    throw new Error('"npx skills" could not read any source, although GitHub and npm answer.')
  })
})
