import { checkScript, runScript, type CheckKind } from '../../lib/project.js'
import type { DoctorContext } from '../context.js'
import { finding, type Finding, type RuleId } from '../rules.js'
import { mentionsScript } from './instructions.js'

const MISSING: Record<CheckKind, { rule: RuleId; message: string }> = {
  test: { rule: 'scripts/no-test', message: 'There is no "test" script, so an agent cannot prove that a change works.' },
  lint: { rule: 'scripts/no-lint', message: 'There is no "lint" script.' },
  typecheck: { rule: 'scripts/no-typecheck', message: 'There is no "typecheck" script, so type errors show up only in the build.' },
}

export function checkScripts({ project, preset, instructions }: DoctorContext): Finding[] {
  if (!project.hasPackageJson) return []
  const kinds: CheckKind[] = project.dependencies.has('typescript') ? ['test', 'lint', 'typecheck'] : ['test', 'lint']
  const text = instructions.map((file) => file.text).join('\n')
  const fixes: Record<CheckKind, string> = {
    test: 'Add a test runner such as Vitest and a "test" script that runs once and exits.',
    lint: 'Add the linter of the framework and a "lint" script.',
    typecheck: `Add "typecheck": "${preset.typecheck}" to package.json.`,
  }
  return kinds.flatMap((kind) => {
    const script = checkScript(project.scripts, kind)
    if (!script) return [finding(MISSING[kind].rule, 'package.json', MISSING[kind].message, fixes[kind])]
    if (instructions.length === 0 || mentionsScript(text, script)) return []
    const command = runScript(project.packageManager, script)
    return [finding('scripts/undocumented', 'AGENTS.md', `The instructions do not mention \`${command}\`.`, 'Add it to the list of commands in AGENTS.md.')]
  })
}
