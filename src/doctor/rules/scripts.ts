import { ecosystemOf, manifestOf, projectTasks } from '../../ecosystems/index.js'
import { formatArgs } from '../../lib/exec.js'
import type { CheckKind } from '../../lib/project.js'
import type { DoctorContext } from '../context.js'
import { finding, type Finding, type RuleId } from '../rules.js'

const MISSING: Record<CheckKind, RuleId> = { test: 'scripts/no-test', lint: 'scripts/no-lint', typecheck: 'scripts/no-typecheck' }
const KINDS: CheckKind[] = ['test', 'lint', 'typecheck']

export function checkScripts({ project, preset, instructions }: DoctorContext): Finding[] {
  const ecosystem = ecosystemOf(project, preset)
  if (!ecosystem) {
    // koder does not know every language, so instructions that exist can already name the commands of this one.
    if (instructions.length > 0) return []
    return (['test', 'lint'] as const).map((kind) => finding(MISSING[kind], null, `Nothing here says how to run a ${kind} command: koder found no file that declares the project, and there are no instructions.`, 'Create the project first, or write its commands in AGENTS.md.'))
  }
  const tasks = projectTasks(project, preset)
  const expected = ecosystem.expects(project, preset)
  const text = instructions.map((file) => file.text).join('\n')
  return KINDS.flatMap((kind) => {
    const task = tasks.find((item) => item.kind === kind)
    const missing = expected[kind]
    if (!task) return missing ? [finding(MISSING[kind], manifestOf(project, ecosystem), missing.message, missing.fix)] : []
    if (instructions.length === 0 || task.mentionedIn(text)) return []
    return [finding('scripts/undocumented', 'AGENTS.md', `The instructions do not mention \`${formatArgs(task.command)}\`.`, 'Add it to the list of commands in AGENTS.md.')]
  })
}
