import { parseArgs, type ParseArgsConfig } from 'node:util'
import { add } from './commands/add.js'
import { takeAgentWords } from './commands/agent-words.js'
import { doctor } from './commands/doctor.js'
import { canOpenMenu, openMenu } from './commands/menu.js'
import { create } from './commands/new.js'
import { chooseSkills, parseKinds } from './commands/skills.js'
import { KoderError } from './lib/errors.js'
import { koderVersion, nodeProblem } from './lib/package-info.js'
import { print } from './lib/ui.js'
import { presets } from './presets/index.js'

const HELP = `koder: create, equip and audit projects so coding agents can work in them.

Usage
  koder                          Open a menu with everything below
  koder new [framework] [name]   Create a project with the official generator, then add the harness
  koder add [path]               Add the harness to an existing project
  koder skills [path]            Choose official skills of your framework
  koder doctor [path]            Score how ready a project is for agents, from 0 to 100

Options for new and add
  -a, --agent <ids>     Agents, separated by commas or spaces: claude-code,codex,opencode,
                        cursor,gemini-cli,pi,hermes-agent. For any other id of "npx skills",
                        use commas
  -y, --yes             Accept the plan without questions
      --dry-run         Show what would happen and change nothing
      --no-skills       Do not run "npx skills add"
      --pick-skills     Choose the skills from the official sources
      --skills-from <kinds>
                        Take the skills by kind instead, separated by commas: project (the
                        framework itself), company (its owner, such as Vercel for Next.js)
                        and dependency (tools in package.json). By default: project,dependency

Options for new
      --pm <name>       npm, pnpm, yarn or bun, for JavaScript frameworks
      --install         Install dependencies when the generator does not, as in React (Vite)
      --skip-install    Do not install dependencies

Options for add
      --framework <id>  One of the frameworks below, or generic, instead of detecting it
      --keep            On conflict, keep your file
      --force           On conflict, replace your file and save a backup in .koder/backup

Options for skills
  -a, --agent, --framework, --dry-run, --skills-from and --yes, as above

Options for doctor
      --json            Print the full report as JSON
      --score           Print only the number
      --min-score <n>   Exit with code 1 when the score is lower
      --badge <file>    Save an SVG badge
      --code-health     Also run your linter and react-doctor, if they are installed

Frameworks
  ${presets.flatMap(({ id }) => (id === 'generic' ? [] : id)).join(', ')}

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
  'pick-skills': { type: 'boolean' },
  'skills-from': { type: 'string', multiple: true },
} as const satisfies ParseArgsConfig['options']

function parse<T extends NonNullable<ParseArgsConfig['options']>>(args: string[], options: T, maxPositionals: number) {
  try {
    const parsed = parseArgs({ args, options, allowPositionals: true, strict: true, tokens: true })
    checkCount(parsed.positionals, maxPositionals)
    return parsed
  } catch (error) {
    if (error instanceof KoderError) throw error
    throw new KoderError(`${(error as Error).message.split('. ')[0]}. Run "koder --help".`, 2)
  }
}

function checkCount(positionals: string[], max: number): void {
  if (positionals.length > max) throw new KoderError(`Unexpected argument "${positionals[max]}". Run "koder --help".`, 2)
}

/** Like `parse`, for the commands with `--agent`. Its ids can also go with spaces. */
function parseWithAgents<T extends NonNullable<ParseArgsConfig['options']>>(args: string[], options: T, maxPositionals: number, command: 'new' | 'project') {
  const { values, tokens } = parse(args, options, Infinity)
  const { agents, positionals } = takeAgentWords(tokens, command)
  checkCount(positionals, maxPositionals)
  const given = (values as { agent?: string[] }).agent?.flatMap((value) => value.split(','))
  return { values, positionals, agents: given && [...given, ...agents] }
}

type SkillFlags = { 'no-skills'?: boolean | undefined; 'pick-skills'?: boolean | undefined; 'skills-from'?: string[] | undefined }

function checkSkillFlags(values: SkillFlags): void {
  const given = (['no-skills', 'pick-skills', 'skills-from'] as const).filter((name) => values[name])
  if (given.length > 1) throw new KoderError(`Use --${given[0]} or --${given[1]}, not both.`, 2)
}

async function runNew(args: string[]): Promise<void> {
  const { values, positionals, agents } = parseWithAgents(args, { ...SHARED, pm: { type: 'string' }, install: { type: 'boolean' }, 'skip-install': { type: 'boolean' } } as const, 2, 'new')
  if (values.help) return print(HELP)
  checkSkillFlags(values)
  await create({
    ...(positionals[0] ? { framework: positionals[0] } : {}),
    ...(positionals[1] ? { name: positionals[1] } : {}),
    ...(agents ? { agents } : {}),
    ...(values.pm ? { packageManager: values.pm } : {}),
    cwd: process.cwd(),
    yes: values.yes ?? false,
    dryRun: values['dry-run'] ?? false,
    skills: !values['no-skills'],
    pickSkills: values['pick-skills'] ?? false,
    ...(values['skills-from'] ? { kinds: parseKinds(values['skills-from']) } : {}),
    skipInstall: values['skip-install'] ?? false,
    install: values.install ?? false,
  })
}

async function runAdd(args: string[]): Promise<void> {
  const { values, positionals, agents } = parseWithAgents(
    args,
    { ...SHARED, framework: { type: 'string' }, keep: { type: 'boolean' }, force: { type: 'boolean' } } as const,
    1,
    'project',
  )
  if (values.help) return print(HELP)
  checkSkillFlags(values)
  if (values.keep && values.force) throw new KoderError('Use --keep or --force, not both.', 2)
  await add({
    path: positionals[0] ?? '.',
    ...(agents ? { agents } : {}),
    ...(values.framework ? { framework: values.framework } : {}),
    ...(values.keep ? { onConflict: 'keep' as const } : values.force ? { onConflict: 'overwrite' as const } : {}),
    yes: values.yes ?? false,
    dryRun: values['dry-run'] ?? false,
    skills: !values['no-skills'],
    pickSkills: values['pick-skills'] ?? false,
    ...(values['skills-from'] ? { kinds: parseKinds(values['skills-from']) } : {}),
  })
}

async function runSkills(args: string[]): Promise<void> {
  const { help, agent, yes, 'dry-run': dryRun, 'skills-from': skillsFrom } = SHARED
  const { values, positionals, agents } = parseWithAgents(args, { help, agent, yes, 'dry-run': dryRun, 'skills-from': skillsFrom, framework: { type: 'string' } } as const, 1, 'project')
  if (values.help) return print(HELP)
  await chooseSkills({
    path: positionals[0] ?? '.',
    ...(agents ? { agents } : {}),
    ...(values.framework ? { framework: values.framework } : {}),
    ...(values['skills-from'] ? { kinds: parseKinds(values['skills-from']) } : {}),
    yes: values.yes ?? false,
    dryRun: values['dry-run'] ?? false,
  })
}

async function runDoctor(args: string[]): Promise<void> {
  const { values, positionals } = parse(
    args,
    {
      help: { type: 'boolean', short: 'h' },
      json: { type: 'boolean' },
      score: { type: 'boolean' },
      'min-score': { type: 'string' },
      badge: { type: 'string' },
      'code-health': { type: 'boolean' },
    } as const,
    1,
  )
  if (values.help) return print(HELP)
  if (values.json && values.score) throw new KoderError('Use --json or --score, not both.', 2)
  if (values['code-health'] && (values.json || values.score)) throw new KoderError('--code-health prints the output of other tools, so it cannot be used with --json or --score.', 2)
  const minimum = values['min-score']
  if (minimum !== undefined && !/^(100|\d{1,2})$/.test(minimum)) throw new KoderError('--min-score needs a number from 0 to 100.', 2)
  await doctor({
    path: positionals[0] ?? '.',
    format: values.json ? 'json' : values.score ? 'score' : 'text',
    ...(values.badge ? { badge: values.badge } : {}),
    ...(minimum === undefined ? {} : { minScore: Number(minimum) }),
    codeHealth: values['code-health'] ?? false,
  })
}

async function main([command, ...args]: string[]): Promise<void> {
  const outdated = nodeProblem()
  if (outdated) throw new KoderError(outdated, 2)
  switch (command) {
    case 'new':
      return runNew(args)
    case 'add':
      return runAdd(args)
    case 'skills':
      return runSkills(args)
    case 'doctor':
      return runDoctor(args)
    case '-v':
    case '--version':
      return print(koderVersion())
    case undefined:
      return canOpenMenu() ? openMenu(HELP) : print(HELP)
    case '-y':
    case '--yes':
    case 'help':
    case '-h':
    case '--help':
      return print(HELP)
    default:
      throw new KoderError(`Unknown command "${command}". Run "koder --help".`, 2)
  }
}

/** A problem of the disk, such as a full one, is not a bug of koder, and its message already names the file. */
const isSystemError = (error: unknown): error is NodeJS.ErrnoException => error instanceof Error && 'syscall' in error && 'code' in error

main(process.argv.slice(2)).catch((failure: unknown) => {
  const error = isSystemError(failure) ? new KoderError(failure.message) : failure
  const expected = error instanceof KoderError
  process.stderr.write(`${expected ? `koder: ${error.message}` : error instanceof Error ? error.stack : String(error)}\n`)
  process.exitCode = expected ? error.exitCode : 1
})
