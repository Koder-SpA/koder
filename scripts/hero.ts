import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { stripVTControlCharacters } from 'node:util'
import { runCommand } from '../src/lib/exec.js'
import { koderVersion, packageRoot } from '../src/lib/package-info.js'
import { findPreset } from '../src/presets/index.js'

/**
 * Records the session that the banner of the README plays: koder on a new Next.js project.
 * It needs the network, so it is not part of `pnpm generate`. Run "pnpm hero" when the output
 * of the CLI changes, and then "pnpm readme" to draw the banner again.
 */
const AGENTS = 'claude-code,codex'
const COMMANDS = [['doctor'], ['add', '--agent', AGENTS, '--yes'], ['doctor']]
const CLI = ['--import', import.meta.resolve('tsx'), join(packageRoot(), 'src/cli.ts')]

/** Leaves out what `npx skills` prints, because it is another program and draws animations. */
function own(output: string): string {
  const lines = output.split('\n')
  const text = lines.map((line) => stripVTControlCharacters(line))
  const start = text.findIndex((line) => line.startsWith('$ npx --yes skills'))
  const end = text.findIndex((line) => /^Done\. \d+ files/.test(line))
  return start < 0 || end < 0 ? output : [...lines.slice(0, start + 1), '', ...lines.slice(end)].join('\n')
}

const cwd = mkdtempSync(join(tmpdir(), 'koder-hero-'))
try {
  const generator = findPreset('nextjs')!.generator!({ name: 'my-app', cwd, packageManager: 'npm', skipInstall: true, agents: AGENTS.split(',') })
  for (const command of [generator].flat()) if ((await runCommand(command)) !== 0) throw new Error('create-next-app failed')
  const root = join(cwd, 'my-app')
  const { NO_COLOR: _, ...env } = process.env
  const steps = COMMANDS.map((args) => ({
    command: `npx koder ${args.join(' ')}`,
    // With colors, because the banner shows them.
    output: own(execFileSync(process.execPath, [...CLI, ...args], { cwd: root, encoding: 'utf8', env: { ...env, FORCE_COLOR: '1' } }).replaceAll(cwd, '')),
  }))
  mkdirSync(join(packageRoot(), 'assets/hero'), { recursive: true })
  writeFileSync(join(packageRoot(), 'assets/hero/session.json'), `${JSON.stringify({ koder: koderVersion(), steps }, null, 2)}\n`)
  console.log('Wrote assets/hero/session.json. Now run "pnpm readme".')
} finally {
  rmSync(cwd, { recursive: true })
}
