import type { SkillSource } from './types.js'

/** Official skills about tools that many projects share. Each one is installed only where its package is a dependency. */

export const NUXT_UI: SkillSource = { source: 'nuxt/ui', names: ['nuxt-ui'], pattern: /^nuxt-ui$/, needs: ['@nuxt/ui'] }

/**
 * Only for Next.js. The pattern leaves out the skills of the same source that need an account of Vercel,
 * load their rules from the network or are about something else. See docs/decisions.md.
 */
export const VERCEL_SKILLS: SkillSource = {
  source: 'vercel-labs/agent-skills',
  names: ['vercel-react-best-practices', 'vercel-composition-patterns', 'vercel-react-view-transitions'],
  pattern: /^vercel-(react-best-practices|composition-patterns|react-view-transitions)$/,
  company: { name: 'Vercel', owns: 'Next.js' },
}

/** For every preset of JavaScript. */
export const NODE_SKILLS: SkillSource[] = [
  // Only this one, also in the selector: others of the same source run packages of third parties with npx. See docs/decisions.md.
  { source: 'microsoft/typescript-skills', names: ['typescript-strict'], pattern: /^typescript-strict$/, needs: ['typescript'] },
  { source: 'microsoft/playwright-cli', names: ['playwright-cli'], pattern: /^playwright-/, needs: ['@playwright/test', 'playwright'] },
]
