import { parse, type TomlTable } from 'smol-toml'
import { isObject } from '../lib/json.js'
import type { Project } from '../lib/project.js'
import { normalize } from '../lib/text.js'
import { makeTasks, task } from './task.js'
import type { Ecosystem, Task, TaskKind } from './types.js'

const REQUIREMENTS = ['requirements.txt', 'requirements-dev.txt', 'dev-requirements.txt', 'requirements/base.txt', 'requirements/dev.txt', 'requirements/local.txt']

export type Python = {
  /** Normalized names, as in PEP 503. */
  dependencies: Set<string>
  /** Sections under `[tool]` in pyproject.toml. */
  tools: Set<string>
  install: string[]
  /** What goes before a command so that it runs inside the environment of the project. */
  prefix: string[]
}

function readToml(text: string | null): TomlTable {
  try {
    return text === null ? {} : parse(text)
  } catch {
    // The tools of the language report this better than koder.
    return {}
  }
}

function requirementName(line: string): string[] {
  const match = /^\s*([A-Za-z0-9][\w.-]*)/.exec(line)
  return match ? [match[1]!.toLowerCase().replace(/[-_.]+/g, '-')] : []
}

const table = (value: unknown, key: string): Record<string, unknown> => {
  const child = isObject(value) ? value[key] : undefined
  return isObject(child) ? child : {}
}
const names = (list: unknown): string[] => (Array.isArray(list) ? list.flatMap((item) => (typeof item === 'string' ? requirementName(item) : [])) : [])

export function readPython(project: Project): Python {
  const pyproject = readToml(project.read('pyproject.toml'))
  const pipfile = readToml(project.read('Pipfile'))
  const tool = table(pyproject, 'tool')
  const poetry = table(tool, 'poetry')
  const groups = [
    ...Object.values(table(pyproject, 'dependency-groups')),
    ...Object.values(table(table(pyproject, 'project'), 'optional-dependencies')),
    table(pyproject, 'project').dependencies,
    table(tool, 'uv')['dev-dependencies'],
  ]
  const tables = [
    table(poetry, 'dependencies'),
    table(poetry, 'dev-dependencies'),
    ...Object.values(table(poetry, 'group')).map((group) => table(group, 'dependencies')),
    table(pipfile, 'packages'),
    table(pipfile, 'dev-packages'),
  ]
  const requirements = REQUIREMENTS.filter((file) => project.exists(file))
  const dependencies = new Set([
    ...groups.flatMap(names),
    ...tables.flatMap((item) => Object.keys(item).flatMap(requirementName)),
    ...requirements.flatMap((file) => (project.read(file) ?? '').split('\n').flatMap(requirementName)),
  ])
  const found = { dependencies, tools: new Set(Object.keys(tool)) }

  const installable = ['pyproject.toml', 'setup.py'].some((file) => project.exists(file)) && requirements.length === 0
  if (project.exists('poetry.lock') || found.tools.has('poetry')) return { ...found, install: ['poetry', 'install'], prefix: ['poetry', 'run'] }
  if (project.exists('pdm.lock')) return { ...found, install: ['pdm', 'install'], prefix: ['pdm', 'run'] }
  if (project.exists('uv.lock') || found.tools.has('uv')) return { ...found, install: ['uv', 'sync'], prefix: ['uv', 'run'] }
  if (project.exists('Pipfile')) return { ...found, install: ['pipenv', 'install', '--dev'], prefix: ['pipenv', 'run'] }
  if (installable) return { ...found, install: ['pip', 'install', '-e', '.'], prefix: [] }
  return { ...found, install: ['pip', 'install', ...requirements.flatMap((file) => ['-r', file])], prefix: [] }
}

/** A plugin such as pytest-django brings pytest with it. */
export function usesPytest(project: Project, { dependencies, tools }: Python): boolean {
  const configured = ['pytest.ini', 'conftest.py', 'tests/conftest.py'].some((file) => project.exists(file))
  return configured || tools.has('pytest') || [...dependencies].some((name) => /^pytest(-|$)/.test(name))
}

/** Files where a Python project writes the commands that it runs. */
const COMMAND_FILES = ['tox.ini', 'tox.toml', 'noxfile.py', 'pyproject.toml', 'setup.cfg', 'Makefile', 'justfile', 'Justfile']
const COMMAND_START = /^(?:-\s+)?(?:run:|commands\s*=|cmd\s*=|lint\s*=|typecheck\s*=|typing\s*=|session\.run\()?[\s@["'{]*(?:(?:uv|poetry|pdm|pipenv|hatch) run\s+)?(?:python3? -m\s+)?/

/**
 * How the project itself runs a tool on some of its paths, such as `mypy src`, or null. Only simple arguments count,
 * and each path must exist, because a name after the tool can also be something else, such as a package to install.
 */
function declaredCommand(project: Project, tool: string): string[] | null {
  const workflows = project.list('.github/workflows').filter((file) => /\.ya?ml$/.test(file)).map((file) => `.github/workflows/${file}`)
  for (const file of [...COMMAND_FILES, ...workflows]) {
    for (const line of (project.read(file) ?? '').split('\n')) {
      // A list such as ["mypy", "src"] reads like the command.
      const text = line.trim().replace(/["']\s*,\s*["']/g, ' ')
      const [, args] = new RegExp(`^${tool}((?:\\s+[\\w./=-]+)+)["'\\])},]*$`).exec(text.replace(COMMAND_START, '')) ?? []
      const words = args?.trim().split(/\s+/) ?? []
      const paths = words.filter((word) => !word.startsWith('-'))
      if (paths.length > 0 && paths.every((path) => project.exists(path))) return [tool, ...words]
    }
  }
  return null
}

/** True when the settings of mypy say what to check, so that it runs without arguments. */
function mypyHasTargets(project: Project): boolean {
  const settings = table(table(readToml(project.read('pyproject.toml')), 'tool'), 'mypy')
  if (['files', 'packages', 'modules'].some((key) => key in settings)) return true
  return ['mypy.ini', '.mypy.ini', 'setup.cfg'].some((file) => {
    const section = /^\[mypy\][^\n]*\n((?:(?!\[).*(?:\n|$))*)/m.exec(normalize(project.read(file) ?? ''))
    return /^(?:files|packages|modules)\s*=/m.test(section?.[1] ?? '')
  })
}

function tasks(project: Project): Task[] {
  const info = readPython(project)
  const { dependencies, tools, install, prefix } = info
  const uses = (name: string, ...files: string[]): boolean => dependencies.has(name) || tools.has(name) || files.some((file) => project.exists(file))
  const run = (kind: TaskKind, ...command: string[]): Task[] => [task(kind, [...prefix, ...command])]

  // Without a target, mypy fails, and with one that the project does not use, it can report errors that the team never sees.
  const mypy = mypyHasTargets(project) ? ['mypy'] : declaredCommand(project, 'mypy')
  const lint = uses('ruff', 'ruff.toml', '.ruff.toml') ? run('lint', 'ruff', 'check') : uses('flake8', '.flake8') ? run('lint', 'flake8') : []
  const typecheck = uses('mypy', 'mypy.ini', '.mypy.ini')
    ? mypy
      ? run('typecheck', ...mypy)
      : []
    : uses('pyright', 'pyrightconfig.json')
      ? run('typecheck', 'pyright')
      : uses('ty', 'ty.toml')
        ? run('typecheck', 'ty', 'check')
        : []
  const folder = ['tests', 'test'].find((name) => project.exists(name))
  const test = usesPytest(project, info)
    ? run('test', 'pytest')
    : folder
      ? run('test', 'python', '-m', 'unittest', 'discover', '-s', folder)
      : []

  const found = [...lint, ...typecheck, ...test]
  return [...(install.length > 2 || install[0] !== 'pip' ? [task('install', install)] : []), ...found, ...makeTasks(project, found)]
}

export const python: Ecosystem = {
  id: 'python',
  name: 'Python',
  manifests: ['pyproject.toml', 'requirements.txt', 'setup.py', 'setup.cfg', 'Pipfile', 'manage.py'],
  tasks,
  // Type annotations are optional in Python, so a type checker is a choice of the team.
  expects: () => ({
    test: { message: 'koder found no test runner, so an agent cannot prove that a change works.', fix: 'Add pytest to the development dependencies and write a first test.' },
    lint: { message: 'koder found no linter.', fix: 'Add a linter such as Ruff to the development dependencies.' },
  }),
  testName: 'test command',
  note: (project) => {
    const { install, prefix } = readPython(project)
    return prefix.length ? `Use ${install[0]} only, and do not add another lockfile.` : 'Run them inside the virtual environment of the project.'
  },
  envFiles: ['.env'],
}
