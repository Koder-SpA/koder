import { join } from 'node:path'
import { readPython, usesPytest } from '../ecosystems/python.js'
import type { Preset } from './types.js'
import { UV } from './uv.js'

export const django: Preset = {
  id: 'django',
  name: 'Django',
  detect: (project) => /django/.test(project.read('manage.py') ?? '') || readPython(project).dependencies.has('django'),
  ecosystem: 'python',
  tasks: (project) => {
    // A reusable app has no manage.py, so it keeps the commands of any Python package.
    if (!project.exists('manage.py')) return {}
    const info = readPython(project)
    const manage = (command: string): string[] => [...info.prefix, 'python', 'manage.py', command]
    return { dev: manage('runserver'), ...(usesPytest(project, info) ? {} : { test: manage('test') }) }
  },
  frontend: false,
  rules: ['testing', 'django'],
  mcp: [],
  // Django publishes no skills. These two are read-only reviews, maintained by Sentry.
  skills: { source: 'getsentry/skills', names: ['django-access-review', 'django-perf-review'], pattern: /^django(-|$)/, community: true },
  requires: [UV],
  generator: ({ name, cwd, skipInstall }) => {
    const root = join(cwd, name)
    return [
      // The package is called "config" because the name of a folder is not always a valid module name.
      { command: 'uvx', args: ['--from', 'django@latest', 'django-admin', 'startproject', 'config', name], cwd },
      { command: 'uv', args: ['init', '--bare', '--no-workspace'], cwd: root },
      { command: 'uv', args: ['add', ...(skipInstall ? ['--no-sync'] : []), 'django'], cwd: root },
    ]
  },
}
