import { RULES, type Finding, type RuleId } from './rules.js'

/** A project that leaks a credential is never "good", whatever else it does right. */
const LEAK_CAP = 40

export type Label = 'Ready' | 'Good' | 'Needs work' | 'Not ready'

export function score(findings: Finding[]): number {
  const counts = new Map<RuleId, number>()
  for (const { rule } of findings) counts.set(rule, (counts.get(rule) ?? 0) + 1)
  let total = 100
  for (const [rule, count] of counts) {
    const { penalty } = RULES[rule]
    // More findings of the same rule cost more, but never over twice the penalty.
    total -= penalty * (2 - 1 / count)
  }
  const capped = counts.has('secrets/token') ? Math.min(total, LEAK_CAP) : total
  return Math.max(0, Math.round(capped))
}

export function label(value: number): Label {
  if (value >= 90) return 'Ready'
  if (value >= 75) return 'Good'
  if (value >= 50) return 'Needs work'
  return 'Not ready'
}
