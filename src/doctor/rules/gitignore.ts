import { findAdapter } from '../../agents/index.js'
import { ecosystemOf } from '../../ecosystems/index.js'
import type { DoctorContext } from '../context.js'
import { finding, type Finding } from '../rules.js'

export function checkGitignore({ project, preset, agents, isIgnored }: DoctorContext): Finding[] {
  const findings: Finding[] = []
  const exposed = agents.flatMap((id) => findAdapter(id)?.localFiles ?? []).filter((path) => !isIgnored(path))
  if (exposed.length > 0) {
    const names = exposed.join(' and ')
    findings.push(finding('gitignore/local-settings', '.gitignore', `Git does not ignore ${names}, meant for personal settings.`, `Add ${names} to .gitignore.`))
  }
  const envFiles = ecosystemOf(project, preset)?.envFiles ?? []
  if (envFiles.some((file) => !isIgnored(file))) {
    findings.push(finding('gitignore/env', '.gitignore', `Git does not ignore ${envFiles.join(' and ')}.`, 'Add .env, .env.* and !.env.example to .gitignore.'))
  }
  return findings
}
