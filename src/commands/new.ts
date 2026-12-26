import { intro, select, text } from '@clack/prompts'
import { existsSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { KoderError } from '../lib/errors.js'
import { formatCommand, runCommand, type RunCommand } from '../lib/exec.js'
import { PACKAGE_MANAGERS, type PackageManager } from '../lib/project.js'
import { paint, print } from '../lib/ui.js'
import { presets } from '../presets/index.js'
import { add, answer, askAgents, interactive, parseAgents, resolvePreset } from './add.js'

export type NewCommandOptions = {
  framework?: string
  name?: string
  cwd: string
  agents?: string[]
  packageManager?: string
  yes: boolean
  dryRun: boolean
  skills: boolean
  skipInstall: boolean
  run?: RunCommand
}

function nameProblem(name: string, cwd: string): string | undefined {
  if (!/^[a-z0-9][a-z0-9._-]{0,99}$/.test(name)) return 'Use lowercase letters, numbers, dots, dashes and underscores.'
  const target = join(cwd, name)
  if (existsSync(target) && readdirSync(target).length > 0) return `${name} already exists and is not empty. Use "koder add" inside it.`
  return undefined
}

function choosePackageManager(requested: string | undefined): PackageManager {
  // Package managers identify themselves here, for example "pnpm/11.9.0 npm/? node/...".
  const name = requested ?? process.env.npm_config_user_agent?.split('/')[0] ?? 'npm'
  const known = PACKAGE_MANAGERS.find((manager) => manager === name)
  if (requested && !known) throw new KoderError(`Unknown package manager "${requested}". Use ${PACKAGE_MANAGERS.join(', ')}.`, 2)
  return known ?? 'npm'
}

export async function create(options: NewCommandOptions): Promise<void> {
  const run = options.run ?? runCommand
  const ask = interactive(options.yes)
  if (!ask && !options.yes && !options.dryRun) {
    throw new KoderError('There is no terminal to ask questions in. Use --yes with a framework and a name.', 2)
  }
  if (ask) intro('koder new')

  const available = presets.filter((preset) => preset.generator)
  if (!options.framework && !ask) throw new KoderError('Choose a framework, for example "koder new nextjs my-app --yes".', 2)
  const frameworkId =
    options.framework ??
    answer(await select({ message: 'Which framework?', options: available.map((preset) => ({ value: preset.id, label: preset.name })) }))
  const preset = resolvePreset(frameworkId)
  if (!preset.generator) throw new KoderError(`koder cannot create projects for "${preset.id}". Use "koder add" in an existing one.`, 2)

  if (!options.name && !ask) throw new KoderError(`Give the project a name, for example "koder new ${preset.id} my-app --yes".`, 2)
  const name =
    options.name ?? answer(await text({ message: 'Project name', placeholder: 'my-app', validate: (value) => nameProblem(value ?? '', options.cwd) }))
  const problem = nameProblem(name, options.cwd)
  if (problem) throw new KoderError(problem, 2)

  const agents = options.agents ? parseAgents(options.agents) : ask ? await askAgents(['claude-code']) : ['claude-code']
  const packageManager = choosePackageManager(options.packageManager)
  const command = preset.generator({ name, cwd: resolve(options.cwd), packageManager, skipInstall: options.skipInstall })

  print(`\n${paint('dim', `$ ${formatCommand(command)}`)}`)
  if (options.dryRun) return print(`Then koder adds its harness for ${agents.join(', ')}.\nDry run: nothing was changed.`)
  const code = await run(command)
  const root = join(options.cwd, name)
  if (code !== 0 || !existsSync(join(root, 'package.json'))) {
    throw new KoderError(`The ${preset.name} generator failed (exit code ${code}). koder did not add anything.`)
  }

  await add({ path: root, agents, framework: preset.id, yes: true, dryRun: false, skills: options.skills, seedOverview: true, run })
  print(`\nNext steps\n  cd ${name}\n  Describe the project in AGENTS.md\n  npx koder doctor`)
}
