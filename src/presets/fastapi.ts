import { readPython } from '../ecosystems/python.js'
import type { Preset } from './types.js'
import { UV } from './uv.js'

export const fastapi: Preset = {
  id: 'fastapi',
  name: 'FastAPI',
  detect: (project) => readPython(project).dependencies.has('fastapi'),
  ecosystem: 'python',
  tasks: (project) => {
    // The `fastapi` command comes with the "standard" extra, not with the package alone.
    const declared = [project.read('pyproject.toml'), project.read('requirements.txt')].join('\n')
    const { dependencies, prefix } = readPython(project)
    const hasCommand = dependencies.has('fastapi-cli') || /^.*\bfastapi\b.*\b(standard|all)\b/m.test(declared)
    return hasCommand ? { dev: [...prefix, 'fastapi', 'dev'] } : {}
  },
  frontend: false,
  rules: ['testing', 'fastapi'],
  mcp: [],
  // Published inside the package by its authors.
  skills: [{ source: 'fastapi/fastapi', names: ['fastapi'], pattern: /^fastapi(-|$)/ }],
  requires: [UV],
  alwaysInstalls: true,
  generator: ({ name, cwd }) => ({ command: 'uvx', args: ['fastapi-new@latest', name], cwd }),
}
