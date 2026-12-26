import { join } from 'node:path'
import type { Preset } from './types.js'

/** The first program of the official tutorial: https://go.dev/doc/tutorial/getting-started */
const MAIN = `package main

import "fmt"

func main() {
	fmt.Println("Hello, World!")
}
`

export const go: Preset = {
  id: 'go',
  name: 'Go',
  detect: (project) => project.exists('go.mod'),
  ecosystem: 'go',
  frontend: false,
  rules: ['testing', 'go'],
  mcp: [],
  // The Go team publishes no skills. The author of this set maintains well-known Go libraries.
  skills: {
    source: 'samber/cc-skills-golang',
    names: ['golang-code-style', 'golang-error-handling', 'golang-concurrency', 'golang-testing'],
    pattern: /^(go|golang)(-|$)/,
    community: true,
  },
  requires: [{ name: 'Go', version: ['go', 'version'], matches: /^go version go\d/, install: 'https://go.dev/doc/install' }],
  generator: ({ name, cwd }) => ({ command: 'go', args: ['mod', 'init', name], cwd: join(cwd, name) }),
  starter: { 'main.go': MAIN },
}
