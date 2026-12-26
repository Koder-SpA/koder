import { homedir } from 'node:os'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildMenu, canOpenMenu, readSituation, runMenu, type Menu, type MenuAction, type MenuIO } from '../../src/commands/menu.js'
import { Cancelled, KoderError } from '../../src/lib/errors.js'
import { runAdd, snapshot, tempProject, writeFiles } from '../helpers.js'

const NEXT = { 'package.json': '{"name":"shop","dependencies":{"next":"16"}}' }

beforeEach(() => {
  vi.spyOn(process.stdout, 'write').mockReturnValue(true)
})

describe('what the menu knows about the folder', () => {
  it('suggests a new project outside of one', () => {
    expect(readSituation(tempProject())).toBeNull()
    expect(readSituation(homedir())).toBeNull()
    expect(buildMenu(null)).toMatchObject({ summary: null, initial: 'new' })
  })

  it('suggests the harness, and then doctor, without writing anything', async () => {
    const root = tempProject({ ...NEXT, '.claude/settings.json': '{}' })
    const before = snapshot(root)
    const menu = buildMenu(readSituation(root))
    expect(menu.initial).toBe('add')
    expect(menu.summary!.join('\n')).toMatch(/shop[\s\S]*Next\.js[\s\S]*Claude Code[\s\S]*not installed[\s\S]*\d+\/100/)
    expect(snapshot(root)).toEqual(before)

    await runAdd(root)
    expect(readSituation(root)).toMatchObject({ harness: true })
    expect(buildMenu(readSituation(root)).initial).toBe('doctor')
  })

  it('does not take a choice of skills for a harness', () => {
    const manifest = { schema: 1, preset: 'nextjs', agents: ['claude-code'], skills: { names: [], agents: [], chosen: [] }, files: {} }
    expect(readSituation(tempProject({ ...NEXT, '.koder/harness.json': JSON.stringify(manifest) }))).toMatchObject({ harness: false })
  })

  it('opens with a broken harness and suggests doctor', () => {
    const root = tempProject(NEXT)
    writeFiles(root, { '.koder/harness.json': '{' })
    expect(buildMenu(readSituation(root)).initial).toBe('doctor')
  })
})

/** Answers the menu with a list of actions. Each function in `run` stands in for a real command. */
function simulate(answers: MenuAction[], run: Partial<MenuIO['run']> = {}, interrupted = false) {
  const seen: Menu[] = []
  const calls: string[] = []
  const track = (name: Exclude<MenuAction, 'exit'>) => async (): Promise<void> => {
    calls.push(name)
    await run[name]?.()
  }
  const io: MenuIO = {
    choose: async (menu) => {
      seen.push(menu)
      const next = answers.shift()
      if (!next) throw new Cancelled()
      return next
    },
    interrupted: () => interrupted,
    notify: () => {},
    run: { new: track('new'), add: track('add'), doctor: track('doctor'), skills: track('skills'), mcp: track('mcp'), supported: track('supported'), help: track('help') },
  }
  return { seen, calls, done: runMenu(buildMenu(null), io) }
}

const cancel = async (): Promise<void> => {
  throw new Cancelled()
}

describe('the menu', () => {
  it('runs one action and ends', async () => {
    const { calls, done } = simulate(['new', 'add'])
    await done
    expect(calls).toEqual(['new'])
  })

  it('comes back after the informative actions', async () => {
    const { calls, seen, done } = simulate(['supported', 'help', 'exit'])
    await done
    expect(calls).toEqual(['supported', 'help'])
    expect(seen.map(({ initial }) => initial)).toEqual(['new', 'supported', 'help'])
  })

  it('goes back with Esc and ends with Ctrl+C', async () => {
    const back = simulate(['skills', 'doctor'], { skills: cancel })
    await back.done
    expect(back.calls).toEqual(['skills', 'doctor'])
    await expect(simulate(['skills', 'doctor'], { skills: cancel }, true).done).rejects.toMatchObject({ exitCode: 130 })
    await expect(simulate([]).done).rejects.toMatchObject({ exitCode: 130 })
  })

  it('does not hide a failure', async () => {
    const fail = async (): Promise<void> => {
      throw new KoderError('Broken')
    }
    await expect(simulate(['add'], { add: fail }).done).rejects.toThrow('Broken')
  })
})

describe('without a person', () => {
  const setTerminal = (stdin: boolean, stdout: boolean): void => {
    Object.defineProperty(process.stdin, 'isTTY', { value: stdin, configurable: true })
    Object.defineProperty(process.stdout, 'isTTY', { value: stdout, configurable: true })
  }
  afterEach(() => {
    setTerminal(false, false)
    vi.unstubAllEnvs()
  })

  it('never opens', () => {
    vi.stubEnv('CI', '')
    setTerminal(true, true)
    expect(canOpenMenu()).toBe(true)
    setTerminal(false, true)
    expect(canOpenMenu()).toBe(false)
    setTerminal(true, false)
    expect(canOpenMenu()).toBe(false)
    setTerminal(true, true)
    vi.stubEnv('CI', 'true')
    expect(canOpenMenu()).toBe(false)
  })
})
