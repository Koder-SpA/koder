import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { koder, runScript, type Generated } from './generated.js'

/**
 * The project that the examples start from. `koder add` runs without the skills,
 * so it needs no network here and the result is always the same.
 */
const PROJECT = {
  'package.json': `${JSON.stringify(
    {
      name: 'my-app',
      private: true,
      type: 'module',
      scripts: { dev: 'vite', build: 'tsc -b && vite build', lint: 'oxlint' },
      dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' },
      devDependencies: { '@vitejs/plugin-react': '^6.0.0', oxlint: '^1.0.0', typescript: '^6.0.0', vite: '^8.0.0' },
    },
    null,
    2,
  )}\n`,
  '.gitignore': 'node_modules\ndist\n*.local\n',
}

export function examples(): Generated {
  const root = mkdtempSync(join(tmpdir(), 'koder-example-'))
  try {
    for (const [path, content] of Object.entries(PROJECT)) {
      mkdirSync(dirname(join(root, path)), { recursive: true })
      writeFileSync(join(root, path), content)
    }
    // The order matters: each command sees what the one before it left.
    const files = {
      'examples/doctor-before.txt': koder(['doctor'], root),
      'examples/doctor-before.json': koder(['doctor', '--json'], root),
      'examples/add.txt': koder(['add', '--agent', 'claude-code,codex', '--yes', '--no-skills'], root),
      'examples/doctor-after.txt': koder(['doctor'], root),
      'examples/doctor-after.json': koder(['doctor', '--json'], root),
    }
    return { command: 'examples', files }
  } finally {
    rmSync(root, { recursive: true })
  }
}

runScript(import.meta.url, examples)
