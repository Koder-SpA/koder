import { createContext } from './context.js'
import type { Finding, Severity } from './rules.js'
import { checkAppFiles } from './rules/app-files.js'
import { checkConfig } from './rules/config.js'
import { checkGitignore } from './rules/gitignore.js'
import { checkHarness } from './rules/harness.js'
import { checkInstructions } from './rules/instructions.js'
import { checkScripts } from './rules/scripts.js'
import { checkSecrets } from './rules/secrets.js'
import { checkSkills } from './rules/skills.js'
import { checkWorkflow } from './rules/workflow.js'
import { RULES } from './rules.js'
import { label, score, type Label } from './score.js'

const CHECKS = [checkInstructions, checkScripts, checkSkills, checkWorkflow, checkConfig, checkSecrets, checkAppFiles, checkGitignore, checkHarness]
const ORDER: Record<Severity, number> = { error: 0, warning: 1, info: 2 }

export type Report = {
  project: string
  framework: string
  agents: string[]
  score: number
  label: Label
  findings: Finding[]
}

/** Reads the project and returns the report. Nothing is written and nothing leaves the computer. */
export function diagnose(path: string): Report {
  const context = createContext(path)
  const findings = CHECKS.flatMap((check) => check(context)).sort(
    (a, b) =>
      ORDER[a.severity] - ORDER[b.severity] ||
      RULES[b.rule].penalty - RULES[a.rule].penalty ||
      a.rule.localeCompare(b.rule) ||
      (a.file ?? '').localeCompare(b.file ?? ''),
  )
  const value = score(findings)
  return {
    project: context.project.name,
    framework: context.preset.id,
    agents: context.agents,
    score: value,
    label: label(value),
    findings,
  }
}
