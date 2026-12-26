import { paint } from '../lib/ui.js'
import { printable } from '../lib/text.js'
import type { Report } from './index.js'
import type { Finding, Severity } from './rules.js'

const STYLES: Record<Severity, { sign: string; color: 'red' | 'yellow' | 'blue'; one: string; many: string }> = {
  error: { sign: '✖', color: 'red', one: 'error', many: 'errors' },
  warning: { sign: '▲', color: 'yellow', one: 'warning', many: 'warnings' },
  info: { sign: '●', color: 'blue', one: 'note', many: 'notes' },
}
const MAX_PER_RULE = 5

function location(finding: Finding): string {
  if (!finding.file) return ''
  return finding.line ? `${finding.file}:${finding.line}` : finding.file
}

function count(findings: Finding[], severity: Severity): string {
  const total = findings.filter((item) => item.severity === severity).length
  return `${total} ${total === 1 ? STYLES[severity].one : STYLES[severity].many}`
}

export function formatReport(report: Report): string {
  const { score, findings } = report
  const color = score >= 75 ? 'green' : score >= 50 ? 'yellow' : 'red'
  const filled = Math.round(score / 5)
  const lines = [
    '',
    `  ${paint('bold', 'koder doctor')}  ${paint('dim', printable(report.project))}`,
    '',
    `  ${paint(['bold', color], `${score}/100`)}  ${paint(color, '█'.repeat(filled))}${paint('dim', '░'.repeat(20 - filled))}  ${report.label}`,
    `  ${paint('dim', `Agents found: ${report.agents.join(', ') || 'none'}. Framework: ${report.framework}.`)}`,
    '',
  ]

  const shown = new Map<string, number>()
  for (const finding of findings) {
    const index = (shown.get(finding.rule) ?? 0) + 1
    shown.set(finding.rule, index)
    if (index > MAX_PER_RULE) continue
    const { sign, color: tone } = STYLES[finding.severity]
    lines.push(`  ${paint(tone, sign)} ${paint('bold', printable(location(finding)) || 'project')}  ${paint('dim', finding.rule)}`)
    lines.push(`    ${printable(finding.message)}`)
    if (finding.severity !== 'info') lines.push(`    ${paint('dim', 'Fix:')} ${printable(finding.fix)}`)
    const total = findings.filter((item) => item.rule === finding.rule).length
    if (index === MAX_PER_RULE && total > index) lines.push(paint('dim', `    ...and ${total - index} more of ${finding.rule}. Use --json to see them all.`))
    lines.push('')
  }

  lines.push(`  ${count(findings, 'error')}, ${count(findings, 'warning')}, ${count(findings, 'info')}`)
  return lines.join('\n')
}
