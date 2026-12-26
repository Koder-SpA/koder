import type { CheckKind, Project } from '../lib/project.js'
import type { Task, TaskKind } from './types.js'

const RUNNERS = /^(?:(?:uv|poetry|pdm|pipenv|hatch) run|fvm|bundle exec|python3? -m|php)\s+/
const LOCAL_BIN = /^(?:\.\/|\.\\|vendor\/bin\/|bin\/)/
/** Tools that wrap the real command under the name of the task. */
const WRAPPERS = '(?:make|just|task|mise run|rake|composer|tox -e|nox -s)'

const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** `mvnw` and `mvn` are the same tool for a reader. */
const sameTool = (text: string): string => text.replace(/\b(mvn|gradle)w(?:\.cmd|\.bat)?\b/g, '$1')

/** The words that identify a command, without its runner, folder and options. */
function essence(command: string[]): string {
  let text = command.join(' ')
  while (RUNNERS.test(text)) text = text.replace(RUNNERS, '')
  // On its own, "dev" is a common word and not a command.
  const [tool = '', next = ''] = (text === 'bin/dev' ? text : text.replace(LOCAL_BIN, '')).split(' ')
  return sameTool(/^[a-z][\w:-]*$/.test(next) ? `${tool} ${next}` : tool)
}

/** Builds a task that also recognizes its usual variants, such as `pytest -q` for `uv run pytest`. */
export function task(kind: TaskKind, command: string[]): Task {
  const pattern = new RegExp(`(?<![\\w-])(?:${escape(essence(command))}|${WRAPPERS} ${kind})(?![\\w-])`)
  return { kind, command, mentionedIn: (text) => pattern.test(sameTool(text)) }
}

/** `make test` and similar, for a check that has no other command. */
export function makeTasks(project: Project, found: Task[]): Task[] {
  const makefile = project.read('Makefile') ?? ''
  const kinds: CheckKind[] = ['lint', 'typecheck', 'test']
  return kinds
    .filter((kind) => !found.some((item) => item.kind === kind) && new RegExp(`^${kind}\\s*:(?!=)`, 'm').test(makefile))
    .map((kind) => task(kind, ['make', kind]))
}
