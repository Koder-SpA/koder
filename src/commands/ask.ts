import { isCancel, multiselect, text } from '@clack/prompts'
import { adapters, findAdapter } from '../agents/index.js'
import { Cancelled, KoderError } from '../lib/errors.js'
import { findPreset, presets, type Preset } from '../presets/index.js'

export function interactive(yes: boolean): boolean {
  return !yes && process.stdin.isTTY === true && process.stdout.isTTY === true
}

/** Every question comes before the first write, so cancelling one never leaves work half done. */
export function answer<T>(value: T): Exclude<T, symbol> {
  if (isCancel(value)) throw new Cancelled()
  return value as Exclude<T, symbol>
}

/** Agent ids end up in a command line, so their shape is checked before anything runs. */
export function parseAgents(ids: string[]): string[] {
  const agents = [...new Set(ids.map((id) => id.trim()).filter(Boolean))]
  const invalid = agents.find((id) => !/^[a-z0-9][a-z0-9-]*$/.test(id))
  if (invalid) throw new KoderError(`"${invalid}" is not a valid agent id. Use ids such as claude-code or codex.`, 2)
  return agents
}

export async function askAgents(initial: string[]): Promise<string[]> {
  const other = '__other__'
  const chosen = answer(
    await multiselect({
      message: 'Which coding agents does your team use?',
      options: [
        ...adapters.map((adapter) => ({ value: adapter.id, label: adapter.name })),
        { value: other, label: 'Another agent', hint: 'any id supported by "npx skills"' },
      ],
      initialValues: initial.filter((id) => findAdapter(id)),
    }),
  )
  const extra = initial.filter((id) => !findAdapter(id))
  if (!chosen.includes(other)) return [...chosen, ...extra]
  const ids = answer(await text({ message: 'Agent ids, separated by commas', placeholder: 'windsurf, goose', initialValue: extra.join(', ') }))
  return parseAgents([...chosen.filter((id) => id !== other), ...ids.split(',')])
}

export function resolvePreset(id: string): Preset {
  const preset = findPreset(id)
  if (!preset) throw new KoderError(`Unknown framework "${id}". Supported: ${presets.map((item) => item.id).join(', ')}.`, 2)
  return preset
}
