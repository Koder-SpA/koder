import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { create } from '../../src/commands/new.js'
import { diagnose } from '../../src/doctor/index.js'
import { projectTasks } from '../../src/ecosystems/index.js'
import { probe, runCommand, type Command } from '../../src/lib/exec.js'
import { readProject } from '../../src/lib/project.js'
import { detectPreset } from '../../src/presets/index.js'
import { fakeSkills, read, runAdd, snapshot, tempDir, tempProject } from '../helpers.js'

beforeEach(() => {
  vi.spyOn(process.stdout, 'write').mockReturnValue(true)
})

const MANAGE = 'from django.core.management import execute_from_command_line\n'
const uvProject = (dependencies: string[], dev: string[] = []): string =>
  `[project]\nname = "x"\ndependencies = ${JSON.stringify(dependencies)}\n[dependency-groups]\ndev = ${JSON.stringify(dev)}\n[tool.uv]\n`

function inspect(files: Record<string, string>): { id: string; commands: string[] } {
  const project = readProject(tempProject(files))
  const preset = detectPreset(project)
  return { id: preset.id, commands: projectTasks(project, preset).map(({ command }) => command.join(' ')) }
}

describe('detection', () => {
  it('finds FastAPI and its commands', () => {
    expect(inspect({ 'pyproject.toml': uvProject(['fastapi[standard]>=0.1'], ['pytest', 'ruff']) })).toEqual({
      id: 'fastapi',
      commands: ['uv sync', 'uv run fastapi dev', 'uv run ruff check .', 'uv run pytest'],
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

  it('does not confuse them with other projects', () => {
    expect(inspect({ 'package.json': '{"dependencies":{"next":"16"}}', 'requirements.txt': 'fastapi\n' }).id).toBe('nextjs')
    expect(inspect({ 'package.json': '{"devDependencies":{"vite":"8"}}', 'manage.py': MANAGE }).id).toBe('django')
    expect(inspect({ 'pyproject.toml': uvProject(['flask', 'fastapi-utils-like']) }).id).toBe('generic')
    expect(inspect({ 'manage.py': 'print("mine")\n' }).id).toBe('generic')
    expect(inspect({ 'package.json': '{"dependencies":{"fastapi":"1","django":"1"}}' }).id).toBe('generic')
  })
})

const installed = !process.env.KODER_OFFLINE && probe(['uv', '--version']) !== null

// These run the real generators and then the commands that koder documents.
describe.skipIf(!installed).concurrent('official generators', { timeout: 180_000 }, () => {
  const generate = async (framework: string, name: string, skipInstall: boolean): Promise<string> => {
    const cwd = tempDir()
    const run = async (command: Command): Promise<number> => {
      if (!command.args.includes('skills@1')) return runCommand(command)
      fakeSkills(command.cwd, command.args)
      return 0
    }
    await create({ framework, name, cwd, yes: true, dryRun: false, skills: true, skipInstall, agents: ['claude-code', 'codex'], run })
    const root = join(cwd, name)
    expect(existsSync(join(root, 'package.json'))).toBe(false)
    const before = snapshot(root)
    await runAdd(root)
    expect(snapshot(root)).toEqual(before)
    return root
  }
  const rules = (root: string): string[] => diagnose(root).findings.map(({ rule }) => rule)

  it('creates a FastAPI project that runs', async () => {
    const root = await generate('fastapi', 'my-api', false)
    expect(read(root, 'AGENTS.md')).toContain('| Develop | `uv run fastapi dev` |')
    expect(read(root, 'AGENTS.md')).toContain('There are no checks yet.')
    expect(read(root, '.claude/rules/fastapi.md')).toContain('# Routes')
    expect(rules(root)).toEqual(['scripts/no-test', 'instructions/placeholder', 'scripts/no-lint'])
    expect(await runCommand({ command: 'uv', args: ['run', 'fastapi', '--version'], cwd: root })).toBe(0)
    expect(await runCommand({ command: 'uv', args: ['run', 'python', '-c', 'import main; assert main.app'], cwd: root })).toBe(0)
  })

  it.each([true, false])('creates a Django project that passes its own checks (skip install: %s)', async (skipInstall) => {
    const root = await generate('django', 'my-shop', skipInstall)
    expect(existsSync(join(root, '.venv'))).toBe(!skipInstall)
    expect(read(root, 'AGENTS.md')).toContain('run `uv run python manage.py test`.')
    expect(rules(root)).toEqual(['instructions/placeholder', 'scripts/no-lint'])
    expect(await runCommand({ command: 'uv', args: ['run', 'python', 'manage.py', 'test'], cwd: root })).toBe(0)
  })
})
