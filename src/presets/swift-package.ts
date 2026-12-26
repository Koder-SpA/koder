import { join } from 'node:path'
import type { Preset } from './types.js'

export const swiftPackage: Preset = {
  id: 'swift-package',
  name: 'Swift Package',
  // Many npm packages have a Package.swift for their native part.
  detect: (project) => project.exists('Package.swift') && !project.hasPackageJson,
  ecosystem: 'swift',
  frontend: false,
  rules: ['testing', 'swift'],
  mcp: [],
  // The Swift project publishes no skills. The ones of Apple come with Xcode, and the instructions show how to export them.
  skills: null,
  requires: [{ name: 'Swift', version: ['swift', '--version'], matches: /Swift version \d/, install: 'https://www.swift.org/install/' }],
  generator: ({ name, cwd }) => ({ command: 'swift', args: ['package', 'init', '--type', 'library', '--name', name], cwd: join(cwd, name) }),
}
