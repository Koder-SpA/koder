import { existsSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { badgeSvg, shieldsUrl } from '../doctor/badge.js'
import { diagnose, type Report } from '../doctor/index.js'
import { formatReport } from '../doctor/report.js'
import { projectTasks } from '../ecosystems/index.js'
import { KoderError } from '../lib/errors.js'
import { formatCommand, runCommand, type Command, type RunCommand } from '../lib/exec.js'
import { koderVersion } from '../lib/package-info.js'
import { readProject, type Project } from '../lib/project.js'
import { paint, print } from '../lib/ui.js'
import { detectPreset } from '../presets/index.js'

export type DoctorOptions = {
  path: string
  format: 'text' | 'json' | 'score'
  /** Where to save an SVG badge. */
  badge?: string
  /** Fails when the score is lower. */
  minScore?: number
  /** Also runs the linter and react-doctor, when the project has them. */
  codeHealth: boolean
  run?: RunCommand
}

/** Tools the project already has. koder never downloads them and never repeats their rules. */
function codeHealthCommands(project: Project): Command[] {
  const commands: Command[] = []
  const lint = projectTasks(project, detectPreset(project)).find(({ kind }) => kind === 'lint')
  if (lint) commands.push({ command: lint.command[0]!, args: lint.command.slice(1), cwd: project.root })
  if (project.exists('node_modules/.bin/react-doctor')) {
    commands.push({ command: join('node_modules', '.bin', 'react-doctor'), args: ['--no-telemetry'], cwd: project.root })
  }
  return commands
}

function toJson(report: Report): string {
  const count = (severity: string): number => report.findings.filter((item) => item.severity === severity).length
  return JSON.stringify(
    {
      koder: koderVersion(),
      project: report.project,
      framework: report.framework,
      agents: report.agents,
      score: report.score,
      label: report.label,
      summary: { errors: count('error'), warnings: count('warning'), infos: count('info') },
      diagnostics: report.findings,
      badge: shieldsUrl(report.score),
    },
    null,
    2,
  )
}

export async function doctor(options: DoctorOptions): Promise<void> {
  const root = resolve(options.path)
  if (!existsSync(root) || !statSync(root).isDirectory()) throw new KoderError(`${options.path} is not a folder.`, 2)
  const report = diagnose(root)
  const project = readProject(root)

  if (options.format === 'score') print(String(report.score))
  else if (options.format === 'json') print(toJson(report))
  else {
    print(formatReport(report))
    print()
    print(paint('dim', `  Badge: ![agent ready](${shieldsUrl(report.score)})`))
    if (project.dependencies.has('react')) print(paint('dim', '  This score is about agents, not code. For the health of your React code, run "npx react-doctor@latest".'))
    print()
  }
  if (options.badge) writeFileSync(resolve(options.badge), badgeSvg(report.score))

  if (options.codeHealth) {
    const commands = codeHealthCommands(project)
    if (commands.length === 0) print('  There is no lint command and react-doctor is not installed, so there is nothing else to run.')
    for (const command of commands) {
      print(paint('dim', `$ ${formatCommand(command)}`))
      const code = await (options.run ?? runCommand)(command)
      if (code !== 0) print(paint('yellow', `  It finished with exit code ${code}. This does not change the score.`))
    }
  }
  if (options.minScore !== undefined && report.score < options.minScore) {
    throw new KoderError(`The score is ${report.score}, below the minimum of ${options.minScore}.`)
  }
}
