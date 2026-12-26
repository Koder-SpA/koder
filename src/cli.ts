import { parseArgs, type ParseArgsConfig } from 'node:util'
import { add } from './commands/add.js'
import { create } from './commands/new.js'
import { KoderError } from './lib/errors.js'
import { koderVersion } from './lib/package-info.js'
import { print } from './lib/ui.js'

const HELP = `koder: create, equip and audit projects so coding agents can work in them.

Usage
  koder new [framework] [name]   Create a project with the official generator, then add the harness
  koder add [path]               Add the harness to an existing project

Options for new and add
  -a, --agent <ids>     Agents, separated by commas: claude-code,codex,opencode,cursor,
                        gemini-cli,pi,hermes-agent, or any other id of "npx skills"
  -y, --yes             Accept the plan without questions
      --dry-run         Show what would happen and change nothing
      --no-skills       Do not run "npx skills add"

Options for new
      --pm <name>       npm, pnpm, yarn or bun
      --skip-install    Do not install dependencies

Options for add
      --framework <id>  nextjs, nestjs or generic, instead of detecting it
      --keep            On conflict, keep your file
      --force           On conflict, replace your file and save a backup in .koder/backup

General
  -h, --help            Show help
  -v, --version         Show the version
`

const SHARED = {
  help: { type: 'boolean', short: 'h' },
  agent: { type: 'string', short: 'a', multiple: true },
  yes: { type: 'boolean', short: 'y' },
  'dry-run': { type: 'boolean' },
  'no-skills': { type: 'boolean' },
} as const satisfies ParseArgsConfig['options']

function parse<T extends NonNullable<ParseArgsConfig['options']>>(args: string[], options: T, maxPositionals: number) {
  try {
    const parsed = parseArgs({ args, options, allowPositionals: true, strict: true })
    if (parsed.positionals.length > maxPositionals) throw new Error(`Unexpected argument "${parsed.positionals[maxPositionals]}"`)
    return parsed
  } catch (error) {
    throw new KoderError(`${(error as Error).message.split('. ')[0]}. Run "koder --help".`, 2)
  }
}

const splitAgents = (values: string[] | undefined): string[] | undefined => values?.flatMap((value) => value.split(','))

async function runNew(args: string[]): Promise<void> {
  const { values, positionals } = parse(args, { ...SHARED, pm: { type: 'string' }, 'skip-install': { type: 'boolean' } } as const, 2)
  if (values.help) return print(HELP)
  const agents = splitAgents(values.agent)
  await create({
    ...(positionals[0] ? { framework: positionals[0] } : {}),
    ...(positionals[1] ? { name: positionals[1] } : {}),
    ...(agents ? { agents } : {}),
    ...(values.pm ? { packageManager: values.pm } : {}),
    cwd: process.cwd(),
    yes: values.yes ?? false,
    dryRun: values['dry-run'] ?? false,
    skills: !values['no-skills'],
    skipInstall: values['skip-install'] ?? false,
  })
}

async function runAdd(args: string[]): Promise<void> {
  const { values, positionals } = parse(
    args,
    { ...SHARED, framework: { type: 'string' }, keep: { type: 'boolean' }, force: { type: 'boolean' } } as const,
    1,
  )
  if (values.help) return print(HELP)
  if (values.keep && values.force) throw new KoderError('Use --keep or --force, not both.', 2)
  const agents = splitAgents(values.agent)
  await add({
    path: positionals[0] ?? '.',
    ...(agents ? { agents } : {}),
    ...(values.framework ? { framework: values.framework } : {}),
    ...(values.keep ? { onConflict: 'keep' as const } : values.force ? { onConflict: 'overwrite' as const } : {}),
    yes: values.yes ?? false,
    dryRun: values['dry-run'] ?? false,
    skills: !values['no-skills'],
  })
}

async function main([command, ...args]: string[]): Promise<void> {
  switch (command) {
    case 'new':
      return runNew(args)
    case 'add':
      return runAdd(args)
    case '-v':
    case '--version':
      return print(koderVersion())
    case undefined:
    case 'help':
    case '-h':
    case '--help':
      return print(HELP)
    default:
      throw new KoderError(`Unknown command "${command}". Run "koder --help".`, 2)
  }
}

main(process.argv.slice(2)).catch((error: unknown) => {
  const expected = error instanceof KoderError
  process.stderr.write(`${expected ? `koder: ${error.message}` : error instanceof Error ? error.stack : String(error)}\n`)
  process.exitCode = expected ? error.exitCode : 1
})
