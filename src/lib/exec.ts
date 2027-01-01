import { spawn, spawnSync } from 'node:child_process'

const WINDOWS = process.platform === 'win32'

export type Command = {
  command: string
  args: string[]
  cwd: string
  /** Added to the environment, for tools that have no option for something. It is shown with the command. */
  env?: Record<string, string>
  /** Second program, which reads the output of the first one. */
  pipeTo?: string[]
}
export type RunCommand = (command: Command) => Promise<number>

/** Shell-like rendering, used to show every command before it runs. */
export function formatCommand({ command, args, env = {}, pipeTo }: Omit<Command, 'cwd'>): string {
  const variables = Object.entries(env).map(([name, value]) => `${name}=${value}`)
  const text = [...variables, command, ...args].map((part) => (/^[\w@%+=:,./^~-]+$/.test(part) ? part : JSON.stringify(part))).join(' ')
  return pipeTo ? `${text} | ${formatArgs(pipeTo)}` : text
}

/** The same rendering, for a command written as a list. */
export const formatArgs = ([command = '', ...args]: string[]): string => formatCommand({ command, args })

/** One argument for the shell of Windows. Without quotes, a space splits it and `&`, `|`, `<` or `>` start something else. */
function quoteForCmd(arg: string): string {
  return /^[\w@+=:,./\\~-]+$/.test(arg) ? arg : `"${arg.replace(/(\\*)("|$)/g, (_, slashes: string, quote: string) => slashes + slashes + quote + quote)}"`
}

/** What `spawn` needs to start a program. Windows needs a shell to start `npx`, which gets one line because Node.js does not quote a list. */
export function invocation(command: string, args: string[], windows = WINDOWS): [string, string[]] {
  return windows ? [[command, ...args].map(quoteForCmd).join(' '), []] : [command, args]
}

/** Exit code of a program that Ctrl+C stopped. */
export const INTERRUPTED = 130

/**
 * Runs a command with inherited output and closed stdin, so nothing can prompt.
 * Ctrl+C reaches the command too. koder waits for it, to say what was left behind.
 * Callers must only pass validated arguments, because the shell of Windows replaces `%NAME%` also inside quotes.
 */
export const runCommand: RunCommand = async (command) => {
  let interrupted = false
  const interrupt = (): void => void (interrupted = true)
  process.on('SIGINT', interrupt)
  try {
    const code = await start(command)
    return interrupted ? INTERRUPTED : code
  } finally {
    process.off('SIGINT', interrupt)
  }
}

const start: RunCommand = ({ command, args, cwd, env, pipeTo }) =>
  new Promise((resolve, reject) => {
    const child = spawn(...invocation(command, args), { cwd, env: { ...process.env, ...env }, stdio: ['ignore', pipeTo ? 'pipe' : 'inherit', 'inherit'], shell: WINDOWS })
    child.on('error', reject)
    if (!pipeTo) return void child.on('close', (code) => resolve(code ?? 1))

    const [next = '', ...nextArgs] = pipeTo
    const reader = spawn(...invocation(next, nextArgs), { cwd, stdio: ['pipe', 'inherit', 'inherit'], shell: WINDOWS })
    reader.on('error', reject)
    // A reader that stops early closes the pipe. Its exit code already tells what happened.
    reader.stdin.on('error', () => {})
    child.stdout?.pipe(reader.stdin)
    const closed = (process: typeof child | typeof reader): Promise<number> => new Promise((done) => process.on('close', (code) => done(code ?? 1)))
    void Promise.all([closed(child), closed(reader)]).then(([first, second]) => resolve(first || second))
  })

export type Probe = (command: string[]) => string | null

/** Output of a version command, or null when the program is missing or fails. */
export const probe: Probe = ([command = '', ...args]) => {
  const { status, stdout, stderr } = spawnSync(...invocation(command, args), { encoding: 'utf8', timeout: 30_000, shell: WINDOWS })
  return status === 0 ? `${stdout}${stderr}` : null
}

export type Captured = { code: number; output: string }
export type CaptureCommand = (command: Command) => Promise<Captured>

/** Runs a command that only reads, and returns what it prints. A slow or missing program counts as a failure. */
export const captureCommand: CaptureCommand = ({ command, args, cwd, env }) =>
  new Promise((resolve) => {
    const child = spawn(...invocation(command, args), {
      cwd,
      env: { ...process.env, ...env },
      stdio: ['ignore', 'pipe', 'ignore'],
      shell: WINDOWS,
      timeout: 120_000,
    })
    const chunks: Buffer[] = []
    child.stdout.on('data', (chunk: Buffer) => chunks.push(chunk))
    child.on('error', () => resolve({ code: 1, output: '' }))
    child.on('close', (code) => resolve({ code: code ?? 1, output: Buffer.concat(chunks).toString('utf8') }))
  })
