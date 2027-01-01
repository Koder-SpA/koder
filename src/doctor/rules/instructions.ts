import { realpathSync } from 'node:fs'
import { join, posix } from 'node:path'
import { projectTasks } from '../../ecosystems/index.js'
import { mentionsScript } from '../../ecosystems/node.js'
import { TODO_MARKER } from '../../harness/content.js'
import { isObject, parseJsonc } from '../../lib/json.js'
import { formatArgs } from '../../lib/exec.js'
import { koderCommand } from '../../lib/package-info.js'
import { runScript } from '../../lib/project.js'
import { withoutComments } from '../../lib/text.js'
import type { DoctorContext, TextFile } from '../context.js'
import { finding, type Finding } from '../rules.js'

const CODEX_LIMIT = 32 * 1024
const MAX_LINES = 200
const MIN_CHARACTERS = 200

function withoutCode(text: string): string {
  return text.replace(/^[ \t]*(```|~~~)[\s\S]*?^[ \t]*\1/gm, (block) => block.replace(/[^\n]/g, '')).replace(/`[^`\n]*`/g, '')
}

type Import = { target: string; line: number }

/** `@path` alone in a line. Inside a sentence it can be a person or a package, so a missing file is not reported. */
function imports({ path, text }: TextFile): Import[] {
  return withoutCode(text)
    .split('\n')
    .flatMap((content, index) => {
      const match = /^\s*(?:[-*]\s+)?@((?:\.{1,2}\/)?[\w.-][\w./-]*\.\w+)\s*$/.exec(content)
      return match ? [{ target: posix.normalize(posix.join(posix.dirname(path), match[1]!)), line: index + 1 }] : []
    })
}

/**
 * Claude Code accepts imports anywhere in the text, such as "See @AGENTS.md for the rules", but not in code or quotes:
 * https://code.claude.com/docs/en/memory#import-additional-files
 */
function importsAgents({ path, text }: TextFile): boolean {
  const mentions = withoutCode(text).matchAll(/(?<![^\s*])@((?:\.{1,2}\/)*AGENTS\.md)(?=[.,;:!?]?(?:[\s*]|$))/g)
  return [...mentions].some((match) => posix.join(posix.dirname(path), match[1]!) === 'AGENTS.md')
}

function meaningful(text: string): string {
  return withoutComments(withoutCode(text)).replace(/^#+.*$/gm, '').replace(/\s+/g, ' ').trim()
}

export function checkInstructions({ project, preset, instructions, agents }: DoctorContext): Finding[] {
  const find = (path: string): TextFile | undefined => instructions.find((file) => file.path === path)
  const main = find('AGENTS.md')
  if (!main && instructions.length === 0) {
    return [finding('instructions/missing', 'AGENTS.md', 'There is no AGENTS.md, so every session starts without knowing the project.', `Run "${koderCommand('add')}", or write an AGENTS.md with the commands, conventions and limits of the project.`)]
  }

  const findings: Finding[] = []
  if (!main) {
    findings.push(finding('instructions/no-agents-md', 'AGENTS.md', `Only ${instructions[0]!.path} exists. Most agents read AGENTS.md instead.`, 'Move the shared instructions to AGENTS.md and import it with "@AGENTS.md".'))
  }
  // Without AGENTS.md, one file of another agent with real content is enough.
  const says = (file: TextFile): boolean => meaningful(file.text).length >= MIN_CHARACTERS || imports(file).length > 0
  if (main ? !says(main) : !instructions.some(says)) {
    const { path } = main ?? instructions[0]!
    findings.push(finding('instructions/empty', path, `${path} has almost no content.`, 'Describe the project, its commands, its conventions and what agents must not do.'))
  }
  if (main) {
    const bytes = Buffer.byteLength(main.text)
    if (bytes > CODEX_LIMIT) {
      findings.push(finding('instructions/truncated', 'AGENTS.md', `AGENTS.md has ${Math.round(bytes / 1024)} KiB. Codex stops reading at 32 KiB by default.`, 'Move details to skills or to files that agents open only when needed.'))
    }
  }

  const own: [string, TextFile | undefined][] = [
    ['Claude Code', find('CLAUDE.md') ?? find('.claude/CLAUDE.md')],
    ['CodeBuddy', find('CODEBUDDY.md')],
  ]
  for (const [agent, file] of own) {
    if (!main || !file) continue
    const name = posix.basename(file.path)
    const same = realpathSync(join(project.root, file.path)) === realpathSync(join(project.root, 'AGENTS.md'))
    if (!same && !importsAgents(file)) {
      findings.push(finding('instructions/not-imported', file.path, `${file.path} does not import AGENTS.md. ${agent} reads only ${name} when both exist.`, `Add a line with "@AGENTS.md" to ${name}.`))
    }
  }

  if (main && agents.includes('gemini-cli')) {
    const settings = parseJsonc(project.read('.gemini/settings.json') ?? '{}').value
    const context = isObject(settings) && isObject(settings.context) ? settings.context.fileName : undefined
    const names = Array.isArray(context) ? context : [context]
    const gemini = find('GEMINI.md')
    if (!names.includes('AGENTS.md') && !(gemini && importsAgents(gemini))) {
      findings.push(finding('instructions/not-loaded', '.gemini/settings.json', 'Gemini CLI reads only GEMINI.md, so it never sees AGENTS.md.', 'Set "context": { "fileName": ["AGENTS.md", "GEMINI.md"] } in .gemini/settings.json.'))
    }
  }

  for (const file of instructions) {
    for (const { target, line } of imports(file)) {
      if (!target.startsWith('..') && !project.exists(target)) {
        findings.push(finding('instructions/broken-import', file.path, `${file.path} imports ${target}, which does not exist.`, `Create ${target} or remove the line.`, line))
      }
    }
    const lines = file.text.trimEnd().split('\n').length
    if (lines > MAX_LINES) {
      findings.push(finding('instructions/too-long', file.path, `${file.path} has ${lines} lines and is loaded in every session.`, `Keep it under ${MAX_LINES} lines. Move topics to skills or path-scoped rules.`))
    }
    const marker = file.text.split('\n').findIndex((content) => content.trim() === TODO_MARKER)
    if (marker >= 0) {
      findings.push(finding('instructions/placeholder', file.path, 'The section about the project still has the example text.', 'Say what the project does, who uses it and how the code is organized. Then remove the koder:todo marker.', marker + 1))
    }
  }

  const all = instructions.map((file) => file.text).join('\n')
  const scripts = Object.keys(project.scripts)
  // Installing says nothing about how to work in the project, so it does not count.
  const commands = projectTasks(project, preset).filter(({ kind }) => kind !== 'install')
  const example = commands[0] ? formatArgs(commands[0].command) : scripts[0] && runScript(project.packageManager, scripts[0])
  if (example && !commands.some((task) => task.mentionedIn(all)) && !scripts.some((name) => mentionsScript(all, name, project.scripts[name]))) {
    findings.push(finding('instructions/generic', main ? 'AGENTS.md' : instructions[0]!.path, 'The instructions do not name any command of this project.', `List the real commands, for example \`${example}\`.`))
  }
  return findings
}
