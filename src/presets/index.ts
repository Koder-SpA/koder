import type { Project } from '../lib/project.js'
import { androidKotlin } from './android-kotlin.js'
import { angular } from './angular.js'
import { astro } from './astro.js'
import { django } from './django.js'
import { dotnetMaui } from './dotnet-maui.js'
import { expo } from './expo.js'
import { fastapi } from './fastapi.js'
import { flutter } from './flutter.js'
import { generic } from './generic.js'
import { go } from './go.js'
import { ionicCapacitor } from './ionic-capacitor.js'
import { kotlinMultiplatform } from './kotlin-multiplatform.js'
import { laravel } from './laravel.js'
import { nestjs } from './nestjs.js'
import { nextjs } from './nextjs.js'
import { nuxt } from './nuxt.js'
import { rails } from './rails.js'
import { reactNative } from './react-native.js'
import { react } from './react.js'
import { springBoot } from './spring-boot.js'
import { sveltekit } from './sveltekit.js'
import { swiftIos } from './swift-ios.js'
import { swiftPackage } from './swift-package.js'
import type { Preset } from './types.js'

export type { NewOptions, Preset, Requirement, SkillSource } from './types.js'

/** The first match wins, so a preset goes before the ones that it can be confused with. */
export const presets: Preset[] = [
  // These have a decisive file, even next to a package.json for their assets.
  laravel,
  rails,
  springBoot,
  django,
  flutter,
  // It often has an Android module too.
  kotlinMultiplatform,
  androidKotlin,
  nextjs,
  // Its starters are Angular, React and Vue projects.
  ionicCapacitor,
  nestjs,
  angular,
  nuxt,
  sveltekit,
  astro,
  expo,
  reactNative,
  react,
  dotnetMaui,
  swiftIos,
  fastapi,
  go,
  swiftPackage,
  generic,
]
const ALIASES: Record<string, string> = {
  next: 'nextjs',
  'next.js': 'nextjs',
  nest: 'nestjs',
  ng: 'angular',
  svelte: 'sveltekit',
  rn: 'react-native',
  ionic: 'ionic-capacitor',
  capacitor: 'ionic-capacitor',
  kmp: 'kotlin-multiplatform',
  maui: 'dotnet-maui',
  android: 'android-kotlin',
  ios: 'swift-ios',
  swiftui: 'swift-ios',
  spm: 'swift-package',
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
