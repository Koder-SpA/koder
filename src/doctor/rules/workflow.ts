import { parse as parseToml } from 'smol-toml'
import { adapters, findAdapter, type AgentAdapter } from '../../agents/index.js'
import type { PieceFormat } from '../../agents/types.js'
import { parseFrontmatter } from '../../lib/frontmatter.js'
import { koderCommand } from '../../lib/package-info.js'
import { AGENT_DIRS, type DoctorContext, type TextFile } from '../context.js'
import { finding, type Finding } from '../rules.js'
import { QUOTE_FIX, WORKFLOW_SKILLS } from './skills.js'

function parsePiece(file: TextFile, format: PieceFormat): { data: Record<string, unknown>; error: string | null; loose?: string } {
  if (format.extension === '.toml') {
    try {
      return { data: parseToml(file.text), error: null }
    } catch (error) {
      return { data: {}, error: `not valid TOML: ${String((error as Error).message).split('\n')[0]}` }
    }
  }
  const { data, error, loose } = parseFrontmatter(file.text)
  return { data: data ?? {}, error: error ? `its frontmatter is not valid YAML: ${error}` : null, ...(loose ? { loose } : {}) }
}

export function checkWorkflow({ project, files, agents }: DoctorContext): Finding[] {
  const findings: Finding[] = []
  let count = WORKFLOW_SKILLS.filter((name) => AGENT_DIRS.some((dir) => project.exists(`${dir}/skills/${name}/SKILL.md`))).length

  const check = (adapter: AgentAdapter, format: PieceFormat | undefined, rule: 'workflow/invalid-agent' | 'workflow/invalid-command'): void => {
    if (!format) return
    for (const file of files) {
      if (!file.path.startsWith(`${format.dir}/`) || !file.path.endsWith(format.extension)) continue
      if (/(^|\/)README\.md$/i.test(file.path)) continue
      count += 1
      const { data, error, loose } = parsePiece(file, format)
      if (loose) {
        findings.push(finding('workflow/loose-yaml', file.path, `The frontmatter is not valid YAML (${loose}). Some agents repair it, and others skip the file.`, QUOTE_FIX))
      }
      const missing = format.required.filter((field) => typeof data[field] !== 'string' || !String(data[field]).trim())
      if (error) {
        findings.push(finding(rule, file.path, `${adapter.name} cannot read this file: ${error}.`, format.extension === '.md' ? QUOTE_FIX : 'Fix the TOML syntax.'))
      } else if (missing.length > 0) {
        findings.push(finding(rule, file.path, `${adapter.name} needs ${missing.map((field) => `"${field}"`).join(' and ')} here.`, `Add ${missing.join(' and ')} to the ${format.extension === '.md' ? 'frontmatter' : 'file'}.`))
      }
    }
  }
  for (const adapter of adapters) {
    check(adapter, adapter.roles, 'workflow/invalid-agent')
    check(adapter, adapter.commands, 'workflow/invalid-command')
  }

  if (count === 0) {
    // For an agent without an adapter, running "koder add" again changes nothing.
    const without = agents.length > 0 && !agents.some((id) => findAdapter(id))
    const fix = without
      ? `koder has no workflows for ${agents.join(', ')}. Write them in the format of that agent, or run "${koderCommand('add --agent <id>')}" to add one of the agents in "${koderCommand('--help')}".`
      : `Run "${koderCommand('add')}" to install a feature and a hotfix workflow.`
    findings.push(finding('workflow/none', null, 'There are no subagents, commands or workflows, so each person prompts in their own way.', fix))
  }
  return findings
}
