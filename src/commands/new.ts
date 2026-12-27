import { confirm, intro, select, text } from '@clack/prompts'
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { findEcosystem, manifestOf } from '../ecosystems/index.js'
import { planSkills, sourceLabel, type SkillKind } from '../harness/skills.js'
import { KoderError } from '../lib/errors.js'
import { formatCommand, INTERRUPTED, probe, runCommand, type CaptureCommand, type Command, type Probe, type RunCommand } from '../lib/exec.js'
import { koderCommand } from '../lib/package-info.js'
import { PACKAGE_MANAGERS, readProject, type PackageManager } from '../lib/project.js'
import { paint, print } from '../lib/ui.js'
import { writeFile } from '../lib/write.js'
import { presets, type Preset } from '../presets/index.js'
import { add } from './add.js'
import { answer, askAgents, interactive, parseAgents, resolvePreset } from './ask.js'
import { parseServers, printServers } from './mcp.js'
import { PICK_NEEDS_TERMINAL, pickSkills, skillsOfKinds } from './skills.js'

export type NewCommandOptions = {
  framework?: string
  name?: string
  cwd: string
  agents?: string[]
  packageManager?: string
  yes: boolean
  dryRun: boolean
  skills: boolean
  /** Asks which official skills to install, instead of using the list of koder. */
  pickSkills?: boolean
  /** Takes the skills of these kinds, instead of the list of koder. */
  kinds?: SkillKind[]
  /** Names of MCP servers of the catalog. */
  mcp?: string[]
  skipInstall: boolean
  /** Installs the dependencies when the generator did not. */
  install?: boolean
  run?: RunCommand
  capture?: CaptureCommand
  probe?: Probe
}

const RUNNERS: Record<PackageManager, string> = { npm: 'npx', pnpm: 'pnpm dlx', yarn: 'yarn dlx', bun: 'bunx' }

function nameProblem(name: string, cwd: string): string | undefined {
  if (!/^[a-z0-9][a-z0-9._-]{0,99}$/.test(name)) return 'Use lowercase letters, numbers, dots, dashes and underscores.'
  const target = join(cwd, name)
  if (existsSync(target) && !statSync(target).isDirectory()) return `${name} already exists and is not a folder.`
  if (existsSync(target) && readdirSync(target).length > 0) return `${name} already exists and is not empty. Use "${koderCommand('add')}" inside it.`
  return undefined
}

function choosePackageManager(requested: string | undefined, { name: framework, packageManagers = PACKAGE_MANAGERS }: Preset): PackageManager {
  // Package managers identify themselves here, for example "pnpm/11.9.0 npm/? node/...".
  const name = requested ?? process.env.npm_config_user_agent?.split('/')[0] ?? 'npm'
  const known = PACKAGE_MANAGERS.find((manager) => manager === name)
  if (requested && !known) throw new KoderError(`Unknown package manager "${requested}". Use ${PACKAGE_MANAGERS.join(', ')}.`, 2)
  if (known && packageManagers.includes(known)) return known
  if (requested) throw new KoderError(`The ${framework} generator does not support ${requested}. Use ${packageManagers.join(', ')}.`, 2)
  return 'npm'
}

/** koder never installs a language or its tools: it says what is missing and where to get it. */
function checkRequirements(preset: Preset, probe: Probe): void {
  const missing = (preset.requires ?? []).filter(({ version, matches }) => !matches.test(probe(version) ?? ''))
  if (missing.length === 0) return
  const list = missing.map(({ name, version, install }) => `  ${name}: ${install}\n    Check it with "${version.join(' ')}".`).join('\n')
  throw new KoderError(`${preset.name} projects need programs that koder cannot find on this computer:\n${list}\nkoder does not install them for you. Nothing was changed.`)
}

/** Shows the folder too when a command runs inside the new project. */
function describeCommand(command: Command, cwd: string): string {
  const folder = relative(cwd, command.cwd)
  return `$ ${folder ? `cd ${folder} && ` : ''}${formatCommand(command)}`
}

export async function create(options: NewCommandOptions): Promise<void> {
  const run = options.run ?? runCommand
  // A wrong name must stop before the generator runs.
  const mcp = options.mcp ? parseServers(options.mcp) : []
  if (options.install && options.skipInstall) throw new KoderError('Use --install or --skip-install, not both.', 2)
  const ask = interactive(options.yes)
  if (!ask && !options.yes && !options.dryRun) {
    throw new KoderError('There is no terminal to ask questions in. Use --yes with a framework and a name.', 2)
  }
  if (options.pickSkills && !ask) throw new KoderError(PICK_NEEDS_TERMINAL, 2)
  if (ask) intro('koder new')

  const available = presets.filter((preset) => preset.generator)
  if (!options.framework && !ask) throw new KoderError(`Choose a framework, for example "${koderCommand('new nextjs my-app --yes')}".`, 2)
  const frameworkId =
    options.framework ??
    answer(await select({ message: 'Which framework?', options: available.map((preset) => ({ value: preset.id, label: preset.name })) }))
  const preset = resolvePreset(frameworkId)
  if (!preset.generator) {
    const how = preset.manual ? `${preset.manual}\nThen run "${koderCommand('add')}" inside it.` : `Use "${koderCommand('add')}" in an existing one.`
    throw new KoderError(`koder cannot create projects for "${preset.id}". ${how}`, 2)
  }

  if (!options.name && !ask) throw new KoderError(`Give the project a name, for example "${koderCommand(`new ${preset.id} my-app --yes`)}".`, 2)
  const name =
    options.name ?? answer(await text({ message: 'Project name', placeholder: 'my-app', validate: (value) => nameProblem(value ?? '', options.cwd) }))
  const problem = nameProblem(name, options.cwd)
  if (problem) throw new KoderError(problem, 2)

  const agents = options.agents ? parseAgents(options.agents) : ask ? await askAgents(['claude-code']) : ['claude-code']
  const ecosystem = findEcosystem(preset.ecosystem === 'detect' ? undefined : preset.ecosystem)
  if (options.packageManager && ecosystem.id !== 'node') throw new KoderError(`--pm is only for JavaScript frameworks, and ${preset.name} uses ${ecosystem.name}.`, 2)
  const packageManager = choosePackageManager(options.packageManager, preset)
  const cwd = resolve(options.cwd)
  const commands = [preset.generator({ name, cwd, packageManager, skipInstall: options.skipInstall, agents })].flat()
  const root = join(cwd, name)
  // Asked before the generator runs, so that cancelling leaves nothing behind. Nobody knows its dependencies yet, so every source is offered.
  const chosen = options.kinds ? skillsOfKinds(preset, options.kinds) : options.pickSkills ? await pickSkills({ root: cwd, blocksNpm: false }, preset, preset.skills, undefined, options.capture) : undefined

  print()
  if (options.dryRun || ask) {
    for (const command of commands) print(paint('dim', describeCommand(command, cwd)))
    for (const file of Object.keys(preset.starter ?? {})) print(paint('dim', `+ ${name}/${file}`))
    for (const { source, command } of options.skills ? planSkills(readProject(root), preset.skills, preset.skills, agents, null, chosen) : []) {
      const item = preset.skills.find((other) => other.source === source)!
      if (command) print(paint('dim', `${describeCommand(command, cwd)}${item.needs || item.company ? `   (${sourceLabel(item)})` : ''}`))
    }
    print(`Then koder adds its harness for ${agents.join(', ')}.`)
    if (mcp.length > 0) printServers(readProject(root), preset, agents, mcp)
    if (options.dryRun) return print('Dry run: nothing was changed.')
  }
  checkRequirements(preset, options.probe ?? probe)
  if (ask && !answer(await confirm({ message: `Create ${name}?` }))) return print('Nothing was changed.')
  if (options.skipInstall && preset.alwaysInstalls) print(paint('dim', `Note: the ${preset.name} generator always installs its dependencies.`))
  for (const command of commands) {
    print(paint('dim', describeCommand(command, cwd)))
    mkdirSync(command.cwd, { recursive: true })
    const code = await run(command)
    if (code === 0) continue
    const leftover = existsSync(root) && readdirSync(root).length > 0 ? ` The folder ${name} can be incomplete, so remove it before you try again.` : ''
    throw new KoderError(`The ${preset.name} generator failed (exit code ${code}). koder did not add anything.${leftover}`, code === INTERRUPTED ? INTERRUPTED : 1)
  }
  if (!manifestOf(readProject(root), ecosystem)) {
    throw new KoderError(`The ${preset.name} generator finished without creating ${ecosystem.manifests[0]}. koder did not add anything.`)
  }

  for (const [file, content] of Object.entries(preset.starter ?? {})) {
    if (existsSync(join(root, file))) continue
    print(paint('dim', `+ ${name}/${file}`))
    writeFile(join(root, file), content)
  }

  await add({ path: root, agents, framework: preset.id, yes: true, dryRun: false, skills: options.skills, ...(chosen ? { chosenSkills: chosen } : {}), ...(mcp.length > 0 ? { mcp } : {}), seedOverview: true, ...(ecosystem.id === 'node' ? { packageManager } : {}), run })
  let pending = ecosystem.id === 'node' && !existsSync(join(root, 'node_modules'))
  if (pending && options.install) {
    const command = { command: packageManager, args: ['install'], cwd: root }
    print(paint('dim', describeCommand(command, cwd)))
    const code = await run(command)
    if (code !== 0) throw new KoderError(`The project and its harness are in place, but "${packageManager} install" failed (exit code ${code}). Run it again inside ${name}.`)
    pending = false
  }
  const install = pending ? `  ${packageManager} install\n` : ''
  // pnpm writes this question when a dependency wants to run a script. Allowing it is up to the user.
  const project = readProject(root)
  const approve = project.read('pnpm-workspace.yaml')?.includes('set this to true or false') ? '  pnpm approve-builds\n' : ''
  print(`\nNext steps\n  cd ${name}\n${install}${approve}  Describe the project in AGENTS.md\n  ${project.blocksNpm ? koderCommand('doctor').replace(/^npx/, RUNNERS[project.packageManager]) : koderCommand('doctor')}`)
}
