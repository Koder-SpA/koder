# koder doctor rules

The score starts at 100. The first finding of a rule subtracts its points. More findings of the same rule subtract more, but never over twice the points. A project with a credential in its agent configuration gets 40 at most, and one without instructions for agents also gets 40 at most, because nothing else that it has tells them how to work.

| Score | Label |
|---|---|
| 90 to 100 | Ready |
| 75 to 89 | Good |
| 50 to 74 | Needs work |
| 0 to 49 | Not ready |

| Rule | Severity | Points | What it means |
|---|---|--:|---|
| `instructions/missing` | error | 60 | The project has no instructions for agents. |
| `instructions/empty` | error | 45 | The instructions say almost nothing. |
| `instructions/no-agents-md` | warning | 10 | Instructions exist, but only for one agent. |
| `instructions/not-imported` | error | 12 | CLAUDE.md or CODEBUDDY.md exists but does not import AGENTS.md, so its agent never reads it. |
| `instructions/not-loaded` | error | 8 | Gemini CLI is configured but does not load AGENTS.md. |
| `instructions/broken-import` | error | 8 | An @import points to a file that does not exist. |
| `instructions/truncated` | error | 10 | AGENTS.md is over 32 KiB, the default limit of Codex. |
| `instructions/too-long` | warning | 5 | An instruction file is over 200 lines. |
| `instructions/generic` | warning | 6 | The instructions name no command of this project. |
| `instructions/placeholder` | warning | 4 | The project description was never filled in. |
| `scripts/no-test` | warning | 6 | There is no test command, so agents cannot verify behavior. |
| `scripts/no-lint` | warning | 4 | There is no lint command. |
| `scripts/no-typecheck` | warning | 4 | A TypeScript project has no typecheck script. |
| `scripts/undocumented` | warning | 3 | A check exists, but the instructions do not mention it. |
| `skills/none` | warning | 8 | No skills are installed, although the framework has official ones. |
| `skills/no-framework` | warning | 5 | No installed skill covers the framework. |
| `skills/unrelated` | info | 1 | A skill belongs to a framework this project does not use. |
| `skills/invalid` | error | 6 | A skill is broken or does not follow the Agent Skills format. |
| `skills/loose-yaml` | warning | 4 | A frontmatter is not valid YAML. Some agents repair it and others skip the skill. |
| `workflow/none` | warning | 8 | There are no subagents, commands or workflow skills. |
| `workflow/invalid-agent` | error | 8 | A subagent file cannot be loaded. |
| `workflow/invalid-command` | error | 6 | A command file cannot be loaded. |
| `workflow/loose-yaml` | warning | 4 | A frontmatter is not valid YAML. Some agents repair it and others skip the file. |
| `config/invalid` | error | 10 | An agent settings file cannot be parsed. |
| `mcp/invalid` | error | 8 | An MCP server entry is malformed. |
| `mcp/unpinned` | warning | 2 | An MCP server runs a package without a fixed version. |
| `secrets/token` | error | 40 | A credential is written in the agent configuration. |
| `secrets/env-file` | error | 25 | An environment file is inside an agent folder. |
| `secrets/app-file` | error | 25 | Git does not ignore a key, a certificate or an environment file of a mobile app. |
| `secrets/personal-path` | warning | 4 | The configuration contains a path of one computer. |
| `gitignore/local-settings` | warning | 4 | Personal agent settings are not ignored by Git. |
| `gitignore/env` | warning | 5 | Environment files are not ignored by Git. |
| `gitignore/app-files` | warning | 4 | A mobile app does not ignore the files that sign it. |
| `gitignore/firebase` | info | 0 | The Firebase configuration of the app is in the repository. |
| `gitignore/harness` | warning | 4 | Git ignores harness files, so the team does not get them. |
| `harness/not-installed` | info | 0 | The project does not use the koder harness. |
| `harness/missing` | warning | 3 | A harness file was deleted. |
| `harness/outdated` | warning | 3 | A harness file is older than the installed koder. |
| `harness/diverged` | warning | 2 | A harness file changed both here and in koder. |
| `harness/customized` | info | 0 | The team edited a harness file. |
| `harness/broken` | error | 5 | The harness cannot be compared with koder. |

`koder doctor --json` prints the same findings in [a documented format](schemas.md).

This file is generated from `src/doctor/rules.ts`. Run `pnpm test -u` to update it.
