import type { SkillSource } from './types.js'

/** Official skills about tools that many projects share. Each one is installed only where its package is a dependency. */

export const NUXT_UI: SkillSource = { source: 'nuxt/ui', names: ['nuxt-ui'], pattern: /^nuxt-ui$/, needs: ['@nuxt/ui'] }

/** For every preset of JavaScript. */
export const NODE_SKILLS: SkillSource[] = [
  // Only this one, also in the selector: others of the same source run packages of third parties with npx. See docs/decisions.md.
  { source: 'microsoft/typescript-skills', names: ['typescript-strict'], pattern: /^typescript-strict$/, needs: ['typescript'] },
  { source: 'microsoft/playwright-cli', names: ['playwright-cli'], pattern: /^playwright-/, needs: ['@playwright/test', 'playwright'] },
]
