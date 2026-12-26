import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import * as clack from '@clack/prompts'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { create } from '../../src/commands/new.js'
import { chooseSkills } from '../../src/commands/skills.js'
import { diagnose } from '../../src/doctor/index.js'
import { listCommand, parseSkillList } from '../../src/harness/skills.js'
import { captureCommand, type Captured, type Command } from '../../src/lib/exec.js'
import { packageRoot } from '../../src/lib/package-info.js'
import { presets } from '../../src/presets/index.js'
import { nestjs } from '../../src/presets/nestjs.js'
import { fakeSkills, read, runAdd, snapshot, tempDir, tempProject } from '../helpers.js'

vi.mock('@clack/prompts', async (original) => ({
  ...(await original<typeof clack>()),
  intro: vi.fn<typeof clack.intro>(),
  multiselect: vi.fn<typeof clack.multiselect>(),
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
/** Answers the next list of checkboxes. */
const pick = (names: string[]): void => void vi.mocked(clack.multiselect).mockResolvedValueOnce(names)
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
    const [question] = vi.mocked(clack.multiselect).mock.calls[0]!
    expect(question.initialValues).toEqual(nestjs.skills!.names)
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
    expect(vi.mocked(clack.multiselect).mock.calls[1]![0].initialValues).toEqual(['nestjs', 'nestjs-auth'])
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
    vi.mocked(clack.multiselect).mockResolvedValueOnce(clack.CANCEL_SYMBOL)
    await expect(chooseSkills(options)).rejects.toMatchObject({ exitCode: 130 })
    expect(commands).toEqual([])
    expect(snapshot(root)).toEqual(before)
  })

  it('falls back to the list of koder without a connection, and says so', async () => {
    const root = tempProject({ ...NEST, 'CLAUDE.md': 'x' })
    await chooseSkills({ path: root, dryRun: false, capture: offline, run: runIn(root) })
    expect(clack.multiselect).not.toHaveBeenCalled()
    expect(output).toContain('could not read nestjs/agent-skills')
    expect(commands[0]!.args).toEqual(expect.arrayContaining(nestjs.skills!.names))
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
    pick(['claude-code'])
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
    vi.mocked(clack.multiselect).mockResolvedValueOnce(clack.CANCEL_SYMBOL)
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

// Reads the real repositories, so it needs the network. Set KODER_OFFLINE=1 to skip it.
describe.skipIf(process.env.KODER_OFFLINE)('official source', { timeout: 120_000 }, () => {
  it.concurrent.each(presets.flatMap(({ name, skills }) => (skills ? [{ name, ...skills }] : [])))('lists the skills that koder recommends for $name', async ({ source, names }) => {
    const { code, output: text } = await captureCommand(listCommand(source, tempDir(), false))
    expect(code).toBe(0)
    expect(parseSkillList(text).map(({ name }) => name)).toEqual(expect.arrayContaining(names))
  })
})
