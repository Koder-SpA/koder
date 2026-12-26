import type { Preset } from './types.js'

/** Used by `koder add` and `koder doctor` when no supported framework is found. */
export const generic: Preset = {
  id: 'generic',
  name: 'No framework',
  detect: () => true,
  ecosystem: 'detect',
  frontend: false,
  rules: ['testing'],
  mcp: [],
  skills: null,
  typecheck: 'tsc --noEmit',
  generator: null,
}
