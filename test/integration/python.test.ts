import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { runCommand } from '../../src/lib/exec.js'
import { canGenerate, failingTasks, generate, inspect, rulesOf } from '../generate.js'
import { read } from '../helpers.js'

beforeEach(() => {
  vi.spyOn(process.stdout, 'write').mockReturnValue(true)
})

const MANAGE = 'from django.core.management import execute_from_command_line\n'
const uvProject = (dependencies: string[], dev: string[] = []): string =>
  `[project]\nname = "x"\ndependencies = ${JSON.stringify(dependencies)}\n[dependency-groups]\ndev = ${JSON.stringify(dev)}\n[tool.uv]\n`

describe('detection', () => {
  it('finds FastAPI and its commands', () => {
    expect(inspect({ 'pyproject.toml': uvProject(['fastapi[standard]>=0.1'], ['pytest', 'ruff']) })).toEqual({
      id: 'fastapi',
      commands: ['uv sync', 'uv run fastapi dev', 'uv run ruff check', 'uv run pytest'],
    })
    // Without the "standard" extra there is no `fastapi` command.
    expect(inspect({ 'requirements.txt': 'fastapi==0.1\nuvicorn\n' })).toEqual({ id: 'fastapi', commands: ['pip install -r requirements.txt'] })
    expect(inspect({ 'pyproject.toml': '[tool.poetry.dependencies]\nfastapi = { version = "*", extras = ["standard"] }\n' }).commands).toContain('poetry run fastapi dev')
  })

  it('finds Django and its commands', () => {
    expect(inspect({ 'manage.py': MANAGE, 'pyproject.toml': uvProject(['Django>=6']) })).toEqual({
      id: 'django',
      commands: ['uv sync', 'uv run python manage.py runserver', 'uv run python manage.py test'],
    })
    expect(inspect({ 'manage.py': MANAGE, 'requirements.txt': 'django\npytest-django\n' }).commands).toEqual([
      'pip install -r requirements.txt',
      'python manage.py runserver',
      'pytest',
    ])
    expect(inspect({ 'pyproject.toml': uvProject(['django'], ['pytest']) }).commands).toEqual(['uv sync', 'uv run pytest'])
  })

  it.each<[string, Record<string, string>, string | undefined]>([
    ['its settings in pyproject.toml', { 'pyproject.toml': `${uvProject([], ['mypy'])}[tool.mypy]\nfiles = ["src"]\n` }, 'uv run mypy'],
    ['its settings in mypy.ini', { 'pyproject.toml': uvProject([], ['mypy']), 'mypy.ini': '[mypy]\nstrict = true\nfiles = src\n' }, 'uv run mypy'],
    ['tox.ini', { 'pyproject.toml': uvProject([], ['mypy']), 'tox.ini': '[testenv:types]\ndeps =\n  mypy\ncommands = mypy --strict src\n' }, 'uv run mypy --strict src'],
    ['noxfile.py', { 'pyproject.toml': uvProject([], ['mypy']), 'noxfile.py': '    session.run("mypy", "src")\n' }, 'uv run mypy src'],
    ['a workflow', { 'pyproject.toml': uvProject([], ['mypy']), '.github/workflows/ci.yml': '      - name: mypy src\n      - run: uv run mypy src\n' }, 'uv run mypy src'],
    ['nothing, when the project does not say it', { 'pyproject.toml': uvProject([], ['mypy']), '.github/workflows/ci.yml': '      - run: pip install mypy pytest\n      - run: mypy ${{ matrix.path }}\n' }, undefined],
    ['nothing, when only another section has files', { 'pyproject.toml': uvProject([], ['mypy']), 'setup.cfg': '[mypy]\nstrict = true\n[options]\npackages = find:\n' }, undefined],
  ])('takes the arguments of mypy from %s', (_, files, expected) => {
    expect(inspect({ 'src/x.py': '', ...files }).commands.find((command) => command.includes('mypy'))).toBe(expected)
  })

  it('does not confuse them with other projects', () => {
    expect(inspect({ 'package.json': '{"dependencies":{"next":"16"}}', 'requirements.txt': 'fastapi\n' }).id).toBe('nextjs')
    expect(inspect({ 'package.json': '{"devDependencies":{"vite":"8"}}', 'manage.py': MANAGE }).id).toBe('django')
    expect(inspect({ 'pyproject.toml': uvProject(['flask', 'fastapi-utils-like']) }).id).toBe('generic')
    expect(inspect({ 'manage.py': 'print("mine")\n' }).id).toBe('generic')
    expect(inspect({ 'package.json': '{"dependencies":{"fastapi":"1","django":"1"}}' }).id).toBe('generic')
  })
})

// These run the real generators and then the commands that koder documents.
describe.skipIf(!canGenerate('django')).concurrent('official generators', { timeout: 180_000 }, () => {
  it('creates a FastAPI project that runs', async () => {
    const root = await generate('fastapi', 'my-api')
    expect(read(root, 'AGENTS.md')).toContain('| Develop | `uv run fastapi dev` |')
    expect(read(root, 'AGENTS.md')).toContain('There are no checks yet.')
    expect(read(root, '.claude/rules/fastapi.md')).toContain('# Routes')
    expect(rulesOf(root)).toEqual(['scripts/no-test', 'instructions/placeholder', 'scripts/no-lint'])
    expect(await runCommand({ command: 'uv', args: ['run', 'fastapi', '--version'], cwd: root })).toBe(0)
    expect(await runCommand({ command: 'uv', args: ['run', 'python', '-c', 'import main; assert main.app'], cwd: root })).toBe(0)
  })

  it.each([true, false])('creates a Django project that passes its own checks (skip install: %s)', async (skipInstall) => {
    const root = await generate('django', 'my-shop', skipInstall)
    expect(existsSync(join(root, '.venv'))).toBe(!skipInstall)
    expect(read(root, 'AGENTS.md')).toContain('run `uv run python manage.py test`.')
    expect(rulesOf(root)).toEqual(['instructions/placeholder', 'scripts/no-lint'])
    expect(await failingTasks(root, ['install', 'test'])).toEqual([])
  })
})
