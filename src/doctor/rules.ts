export type Severity = 'error' | 'warning' | 'info'

export type RuleInfo = { severity: Severity; penalty: number; summary: string }

/**
 * Every rule in one place. The score starts at 100. The first finding of a rule
 * subtracts its penalty, and all the others together subtract it once more at most.
 * Without instructions there is nothing to check in them, so that costs more than any problem inside them.
 */
export const RULES = {
  'instructions/missing': { severity: 'error', penalty: 60, summary: 'The project has no instructions for agents.' },
  'instructions/empty': { severity: 'error', penalty: 45, summary: 'The instructions say almost nothing.' },
  'instructions/no-agents-md': { severity: 'warning', penalty: 10, summary: 'Instructions exist, but only for one agent.' },
  'instructions/not-imported': { severity: 'error', penalty: 12, summary: 'CLAUDE.md or CODEBUDDY.md exists but does not import AGENTS.md, so its agent never reads it.' },
  'instructions/not-loaded': { severity: 'error', penalty: 8, summary: 'Gemini CLI is configured but does not load AGENTS.md.' },
  'instructions/broken-import': { severity: 'error', penalty: 8, summary: 'An @import points to a file that does not exist.' },
  'instructions/truncated': { severity: 'error', penalty: 10, summary: 'AGENTS.md is over 32 KiB, the default limit of Codex.' },
  'instructions/too-long': { severity: 'warning', penalty: 5, summary: 'An instruction file is over 200 lines.' },
  'instructions/generic': { severity: 'warning', penalty: 6, summary: 'The instructions name no command of this project.' },
  'instructions/placeholder': { severity: 'warning', penalty: 4, summary: 'The project description was never filled in.' },
  'scripts/no-test': { severity: 'warning', penalty: 6, summary: 'There is no test command, so agents cannot verify behavior.' },
  'scripts/no-lint': { severity: 'warning', penalty: 4, summary: 'There is no lint command.' },
  'scripts/no-typecheck': { severity: 'warning', penalty: 4, summary: 'A TypeScript project has no typecheck script.' },
  'scripts/undocumented': { severity: 'warning', penalty: 3, summary: 'A check exists, but the instructions do not mention it.' },
  'skills/none': { severity: 'warning', penalty: 8, summary: 'No skills are installed, although the framework has official ones.' },
  'skills/no-framework': { severity: 'warning', penalty: 5, summary: 'No installed skill covers the framework.' },
  'skills/unrelated': { severity: 'info', penalty: 1, summary: 'A skill belongs to a framework this project does not use.' },
  'skills/invalid': { severity: 'error', penalty: 6, summary: 'A skill is broken or does not follow the Agent Skills format.' },
  'skills/loose-yaml': { severity: 'warning', penalty: 4, summary: 'A frontmatter is not valid YAML. Some agents repair it and others skip the skill.' },
  'workflow/none': { severity: 'warning', penalty: 8, summary: 'There are no subagents, commands or workflow skills.' },
  'workflow/invalid-agent': { severity: 'error', penalty: 8, summary: 'A subagent file cannot be loaded.' },
  'workflow/invalid-command': { severity: 'error', penalty: 6, summary: 'A command file cannot be loaded.' },
  'workflow/loose-yaml': { severity: 'warning', penalty: 4, summary: 'A frontmatter is not valid YAML. Some agents repair it and others skip the file.' },
  'config/invalid': { severity: 'error', penalty: 10, summary: 'An agent settings file cannot be parsed.' },
  'mcp/invalid': { severity: 'error', penalty: 8, summary: 'An MCP server entry is malformed.' },
  'mcp/unpinned': { severity: 'warning', penalty: 2, summary: 'An MCP server runs a package without a fixed version.' },
  'secrets/token': { severity: 'error', penalty: 40, summary: 'A credential is written in the agent configuration.' },
  'secrets/env-file': { severity: 'error', penalty: 25, summary: 'An environment file is inside an agent folder.' },
  'secrets/app-file': { severity: 'error', penalty: 25, summary: 'Git does not ignore a key, a certificate or an environment file of a mobile app.' },
  'secrets/personal-path': { severity: 'warning', penalty: 4, summary: 'The configuration contains a path of one computer.' },
  'gitignore/local-settings': { severity: 'warning', penalty: 4, summary: 'Personal agent settings are not ignored by Git.' },
  'gitignore/env': { severity: 'warning', penalty: 5, summary: 'Environment files are not ignored by Git.' },
  'gitignore/app-files': { severity: 'warning', penalty: 4, summary: 'A mobile app does not ignore the files that sign it.' },
  'gitignore/firebase': { severity: 'info', penalty: 0, summary: 'The Firebase configuration of the app is in the repository.' },
  'gitignore/harness': { severity: 'warning', penalty: 4, summary: 'Git ignores harness files, so the team does not get them.' },
  'harness/not-installed': { severity: 'info', penalty: 0, summary: 'The project does not use the koder harness.' },
  'harness/missing': { severity: 'warning', penalty: 3, summary: 'A harness file was deleted.' },
  'harness/outdated': { severity: 'warning', penalty: 3, summary: 'A harness file is older than the installed koder.' },
  'harness/diverged': { severity: 'warning', penalty: 2, summary: 'A harness file changed both here and in koder.' },
  'harness/customized': { severity: 'info', penalty: 0, summary: 'The team edited a harness file.' },
  'harness/broken': { severity: 'error', penalty: 5, summary: 'The harness cannot be compared with koder.' },
} as const satisfies Record<string, RuleInfo>

export type RuleId = keyof typeof RULES

export type Finding = {
  rule: RuleId
  severity: Severity
  /** Path relative to the project, or null when the finding is about the whole project. */
  file: string | null
  line: number | null
  message: string
  fix: string
}

export function finding(rule: RuleId, file: string | null, message: string, fix: string, line: number | null = null): Finding {
  return { rule, severity: RULES[rule].severity, file, line, message, fix }
}
