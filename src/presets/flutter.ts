import { readPubspec } from '../ecosystems/dart.js'
import { catalogServers } from '../mcp/catalog.js'
import { snakeName } from './mobile.js'
import type { Preset } from './types.js'

export const flutter: Preset = {
  id: 'flutter',
  name: 'Flutter',
  detect: (project) => readPubspec(project).flutter,
  ecosystem: 'dart',
  frontend: true,
  signs: ['android', 'ios'],
  rules: ['testing', 'flutter'],
  // Part of the Dart SDK, so the version of Flutter also pins it.
  mcp: catalogServers('dart'),
  skills: [
    {
      source: 'flutter/agent-plugins',
      names: [
        'flutter-apply-architecture-best-practices',
        'flutter-setup-declarative-routing',
        'flutter-build-responsive-layout',
        'flutter-fix-layout-issues',
        'flutter-implement-json-serialization',
        'flutter-add-widget-test',
        'flutter-add-integration-test',
        'dart-add-unit-test',
        'dart-fix-runtime-errors',
        'dart-run-static-analysis',
      ],
      pattern: /^(flutter|dart)(-|$)/,
    },
  ],
  requires: [{ name: 'Flutter', version: ['flutter', '--suppress-analytics', '--version'], matches: /^Flutter \d/m, install: 'https://docs.flutter.dev/get-started' }],
  generator: ({ name, cwd, skipInstall }) => ({
    command: 'flutter',
    args: ['--suppress-analytics', 'create', '--org', 'com.example', '--project-name', snakeName(name), '--platforms', 'android,ios', ...(skipInstall ? ['--no-pub'] : []), name],
    cwd,
  }),
}
