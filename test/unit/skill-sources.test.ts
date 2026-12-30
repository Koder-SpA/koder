import { expect, it } from 'vitest'
import { createContext } from '../../src/doctor/context.js'
import { checkSkills } from '../../src/doctor/rules/skills.js'
import { frameworkSource, kindOf } from '../../src/harness/skills.js'
import { presets } from '../../src/presets/index.js'
import { tempProject } from '../helpers.js'

/**
 * koder accepts a source only from the organization of the framework, of the company that owns it or of the tool.
 * A new source fails here until someone says whose organization it is. See "Official skills only" in docs/decisions.md.
 */
const FRAMEWORK: Record<string, string> = {
  nextjs: 'vercel',
  nestjs: 'nestjs',
  angular: 'angular',
  sveltekit: 'sveltejs',
  expo: 'expo',
  fastapi: 'fastapi',
  laravel: 'laravel',
  flutter: 'flutter',
  'android-kotlin': 'android',
  'kotlin-multiplatform': 'Kotlin',
  'dotnet-maui': 'dotnet',
}
const COMPANY: Record<string, string> = { nextjs: 'vercel-labs' }
/** By the first package that turns the source on. */
const TOOL: Record<string, string> = { '@nuxt/ui': 'nuxt', typescript: 'microsoft', '@playwright/test': 'microsoft' }

it('takes skills only from the organization of the framework, its company or the tool', () => {
  for (const { id, skills } of presets) {
    for (const item of skills) {
      const owner = { project: FRAMEWORK[id], company: COMPANY[id], dependency: TOOL[item.needs?.[0] ?? ''] }[kindOf(item)]
      expect(item.source.split('/')[0], `${id}: ${item.source}`).toBe(owner)
    }
  }
  expect(presets.filter(frameworkSource).map(({ id }) => id).sort()).toEqual(Object.keys(FRAMEWORK).sort())
})

it.each(presets.filter((preset) => !frameworkSource(preset)).map((preset) => [preset.id, preset] as const))(
  'koder doctor does not ask for skills in %s, which has no official ones',
  (_, preset) => {
    expect(checkSkills({ ...createContext(tempProject()), preset })).toEqual([])
  },
)
