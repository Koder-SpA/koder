import { execFile, spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify, stripVTControlCharacters } from 'node:util'
import { runCommand } from '../src/lib/exec.js'
import { koderVersion, packageRoot } from '../src/lib/package-info.js'
import { findPreset } from '../src/presets/index.js'
import type { Frame, Session } from './readme/art.js'
import { COLUMNS, ROWS } from './readme/terminal.js'

/**
 * Records the session that the banner of the README plays: a person who creates a Next.js app with
 * the menu of koder. It also saves the two reports of "Before and after". It needs the network, so it
 * is not part of `pnpm generate`. Run "pnpm hero" when the output of the CLI changes, and then
 * "pnpm readme" to draw the banner again.
 */
const AGENTS = 'claude-code,codex'
const CLI = ['--import', import.meta.resolve('tsx'), join(packageRoot(), 'src/cli.ts')]
const KEYS: Record<string, string> = { down: '\u001b[B', space: ' ', enter: '\r' }

/** A key, or a letter, and the text that koder shows when it is ready for the next one. */
type Press = [key: string, until: string]
const down = (label: string): Press => ['down', `● ${label}`]
const SCRIPT: { command: string; folder: string; args: string[]; ready: string; presses: Press[] }[] = [
  {
    command: 'npx @koder-spa/koder',
    folder: '',
    args: [],
    ready: 'to navigate',
    presses: [
      ['enter', 'Which framework?'],
      ...['Ruby on Rails', 'Spring Boot', 'Django', 'Flutter', 'Android (Kotlin)', 'Next.js'].map(down),
      ['enter', 'Project name'],
      ...[...'my-app'].map((letter): Press => [letter, `${letter}█`]),
      ['enter', 'Which coding agents'],
      ['down', 'Codex'],
      ['space', '◼ Codex'],
      ['down', 'OpenCode'],
      ['space', '◼ OpenCode'],
      ['enter', 'Create my-app?'],
      ['enter', ''],
    ],
  },
  {
    command: 'cd my-app && npx @koder-spa/koder skills',
    folder: 'my-app',
    args: ['skills'],
    ready: 'to navigate',
    presses: [
      // Only the skill under the cursor shows its description. The first line is the title of the group, and the next three are the recommended ones.
      ['down', '('],
      ['down', '('],
      ['down', '('],
      ['down', '('],
      ['space', '◼'],
      ['enter', 'Apply this plan?'],
      ['enter', ''],
    ],
  },
  { command: 'npx @koder-spa/koder doctor', folder: 'my-app', args: ['doctor'], ready: '', presses: [] },
]

// CI and NO_COLOR change what koder prints. The user agent is the one of a person who runs npx.
const { NO_COLOR: _color, CI: _ci, ...inherited } = process.env
const env = { ...inherited, FORCE_COLOR: '1', npm_config_user_agent: 'npm/11.0.0' }
/** Makes the pipes of the child look like a terminal with the size of the banner, so koder asks its questions. */
const TERMINAL = `data:text/javascript,${encodeURIComponent(
  `process.stdin.isTTY=true;process.stdin.setRawMode=()=>process.stdin;Object.assign(process.stdout,{isTTY:true,columns:${COLUMNS},rows:${ROWS}})`,
)}`

/**
 * Cuts the output after each command that koder runs, because the person waits there. What those
 * commands print is left out: they are other programs, and some draw animations.
 */
function pieces(output: string): string[] {
  const lines = output.split('\n')
  const text = lines.map((line) => stripVTControlCharacters(line))
  const result: string[] = []
  let kept: string[] = []
  for (let index = 0; index < lines.length; index += 1) {
    kept.push(lines[index]!)
    if (!/^\$ .*\bnpx /.test(text[index]!)) continue
    // After reading the skills, koder asks. What other programs print can look like a question too.
    const asks = text[index - 1]?.startsWith('Reading the skills')
    const next = text.findIndex((line, other) => other > index && (asks ? /^│$/ : /^(\$ npx |\$ cd |Then koder adds|Framework {2}|Done\. )/).test(line))
    if (next < 0) throw new Error(`koder printed nothing after "${text[index]}"`)
    // A list of what koder is going to run, and not something that is running: nothing is printed between its lines.
    if (/^(\$|Then)/.test(text[next]!) && text.slice(index + 1, next).every((line) => !line.trim())) continue
    result.push(`${kept.join('\n')}\n`)
    kept = text[next]!.startsWith('│') ? [] : ['']
    index = next - 1
  }
  return [...result, kept.join('\n')]
}

async function record(cwd: string, args: string[], ready: string, presses: Press[]): Promise<Frame[]> {
  const child = spawn(process.execPath, ['--import', TERMINAL, ...CLI, ...args], { cwd, env, stdio: ['pipe', 'pipe', 'inherit'] })
  let output = ''
  child.stdout.setEncoding('utf8').on('data', (text: string) => void (output += text))
  let code: number | null | undefined
  child.on('close', (value) => void (code = value))
  const frames: Frame[] = []
  for (const [key, until] of [['', ready] as Press, ...presses]) {
    if (key) child.stdin.write(KEYS[key] ?? key)
    // A pipe that stays open keeps koder waiting after its last question.
    if (!until) setTimeout(() => child.stdin.end(), 500)
    const limit = Date.now() + 120_000
    while (until ? !stripVTControlCharacters(output).includes(until) : code === undefined) {
      if (Date.now() > limit || (until && code !== undefined)) {
        child.kill()
        throw new Error(`koder ${args.join(' ')} did not show "${until}" after "${key}":\n${output}`)
      }
      await new Promise((done) => setTimeout(done, 50))
    }
    // The text can arrive before the rest of its screen.
    if (until) await new Promise((done) => setTimeout(done, 300))
    const parts = pieces(output)
    frames.push(...parts.map((part, index) => ({ key: index === 0 ? key : '', output: part, ...(index < parts.length - 1 ? { running: true as const } : {}) })))
    output = ''
  }
  if (code !== 0) throw new Error(`koder ${args.join(' ')} failed (exit code ${code})`)
  return frames
}

async function recordSteps(base: string): Promise<Session['steps']> {
  const steps: Session['steps'] = []
  for (const { command, folder, args, ready, presses } of SCRIPT) steps.push({ command, frames: await record(join(base, folder), args, ready, presses) })
  return steps
}

async function recordReports(cwd: string): Promise<Session['reports']> {
  mkdirSync(cwd)
  const generator = findPreset('nextjs')!.generator!({ name: 'my-app', cwd, packageManager: 'npm', skipInstall: true, agents: AGENTS.split(',') })
  for (const command of [generator].flat()) if ((await runCommand(command)) !== 0) throw new Error('create-next-app failed')
  const koder = async (...args: string[]): Promise<string> => (await promisify(execFile)(process.execPath, [...CLI, ...args], { cwd: join(cwd, 'my-app'), env })).stdout
  const before = await koder('doctor')
  await koder('add', '--agent', AGENTS, '--yes')
  return { before, after: await koder('doctor') }
}

const base = realpathSync(mkdtempSync(join(tmpdir(), 'koder-hero-')))
try {
  // Two projects that do not share anything, so they are created at the same time.
  const [steps, reports] = await Promise.all([recordSteps(base), recordReports(join(base, 'before'))])
  const session: Session = { koder: koderVersion(), reports, steps }

  const text = `${JSON.stringify(session, null, 2)}\n`
  if (text.includes(base)) throw new Error('The session has a path of this computer.')
  mkdirSync(join(packageRoot(), 'assets/hero'), { recursive: true })
  writeFileSync(join(packageRoot(), 'assets/hero/session.json'), text)
  console.log('Wrote assets/hero/session.json. Now run "pnpm readme".')
} finally {
  rmSync(base, { recursive: true })
}
