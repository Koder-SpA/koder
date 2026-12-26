import { spawn } from 'node:child_process'

export type Command = { command: string; args: string[]; cwd: string }
export type RunCommand = (command: Command) => Promise<number>

/** Shell-like rendering, used to show every command before it runs. */
export function formatCommand({ command, args }: Pick<Command, 'command' | 'args'>): string {
  return [command, ...args].map((part) => (/^[\w@%+=:,./^~-]+$/.test(part) ? part : JSON.stringify(part))).join(' ')
}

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
