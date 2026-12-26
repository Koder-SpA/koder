import type { Project } from '../lib/project.js'
import { angular } from './angular.js'
import { astro } from './astro.js'
import { django } from './django.js'
import { expo } from './expo.js'
import { fastapi } from './fastapi.js'
import { generic } from './generic.js'
import { go } from './go.js'
import { laravel } from './laravel.js'
import { nestjs } from './nestjs.js'
import { nextjs } from './nextjs.js'
import { nuxt } from './nuxt.js'
import { rails } from './rails.js'
import { react } from './react.js'
import { springBoot } from './spring-boot.js'
import { sveltekit } from './sveltekit.js'
import type { Preset } from './types.js'

export type { NewOptions, Preset, Requirement } from './types.js'

/** The first match wins, so a preset goes before the ones that it can be confused with. */
export const presets: Preset[] = [
  // These have a decisive file, even next to a package.json for their assets.
  laravel,
  rails,
  springBoot,
  django,
  nextjs,
  nestjs,
  angular,
  nuxt,
  sveltekit,
  astro,
  expo,
  react,
  fastapi,
  go,
  generic,
]
const ALIASES: Record<string, string> = {
  next: 'nextjs',
  'next.js': 'nextjs',
  nest: 'nestjs',
  ng: 'angular',
  svelte: 'sveltekit',
  'react-native': 'expo',
  vite: 'react',
  'react-vite': 'react',
  golang: 'go',
  'ruby-on-rails': 'rails',
  spring: 'spring-boot',
  springboot: 'spring-boot',
}

export function findPreset(id: string): Preset | undefined {
  const key = id.toLowerCase()
  return presets.find((preset) => preset.id === (ALIASES[key] ?? key))
}

export function detectPreset(project: Project): Preset {
  return presets.find((preset) => preset.detect(project)) ?? generic
}
