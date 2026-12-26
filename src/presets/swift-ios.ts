import { readXcode } from '../ecosystems/swift.js'
import type { Preset } from './types.js'

export const swiftIos: Preset = {
  id: 'swift-ios',
  name: 'iOS (SwiftUI)',
  detect: (project) => {
    const xcode = readXcode(project)
    return xcode !== null && xcode.ios && xcode.swift
  },
  ecosystem: 'swift',
  frontend: true,
  signs: ['ios'],
  rules: ['testing', 'swift-ios'],
  // `xcrun mcpbridge` works only while Xcode is open and allows it, so adding it stays a decision of the team.
  mcp: [],
  // Apple publishes no repository of skills. Xcode exports its own ones.
  skills: null,
  generator: null,
  manual: 'Apple has no command that creates an app. In Xcode, choose File > New > Project > iOS > App, with SwiftUI and Swift Testing.',
}
