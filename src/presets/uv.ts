import type { Requirement } from './types.js'

/** Shared by the Python frameworks. uv also gets a compatible Python when the computer has none. */
export const UV: Requirement = {
  name: 'uv',
  version: ['uv', '--version'],
  matches: /^uv \d/,
  install: 'https://docs.astral.sh/uv/getting-started/installation/',
}
