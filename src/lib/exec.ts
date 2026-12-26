import { spawn, spawnSync } from 'node:child_process'

export type Command = { command: string; args: string[]; cwd: string }
export type RunCommand = (command: Command) => Promise<number>

/** Shell-like rendering, used to show every command before it runs. */
export function formatCommand({ command, args }: Pick<Command, 'command' | 'args'>): string {
  return [command, ...args].map((part) => (/^[\w@%+=:,./^~-]+$/.test(part) ? part : JSON.stringify(part))).join(' ')
}

/** The same rendering, for a command written as a list. */
export const formatArgs = ([command = '', ...args]: string[]): string => formatCommand({ command, args })

/**
 * Runs a command with inherited output and closed stdin, so nothing can prompt.
 * Windows needs a shell to start `npx`; callers must only pass validated arguments.
 */
export const runCommand: RunCommand = ({ command, args, cwd }) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: ['ignore', 'inherit', 'inherit'],
      shell: process.platform === 'win32',
    })
    child.on('error', reject)
    child.on('close', (code) => resolve(code ?? 1))
  })

export type Probe = (command: string[]) => string | null

/** Output of a version command, or null when the program is missing or fails. */
export const probe: Probe = ([command = '', ...args]) => {
  const { status, stdout, stderr } = spawnSync(command, args, { encoding: 'utf8', timeout: 30_000, shell: process.platform === 'win32' })
  return status === 0 ? `${stdout}${stderr}` : null
}
