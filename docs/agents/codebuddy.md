<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# CodeBuddy

```bash
npx koder-cli add --agent codebuddy
```

**Documented.** The file paths and formats follow the [official documentation](#official-documentation) of CodeBuddy. koder does not run the agents, and we have not tested how CodeBuddy behaves with these files.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md`, imported in `CODEBUDDY.md` when the project has that file |
| Roles | `.codebuddy/agents/<role>.md` |
| Workflows | `.codebuddy/commands/<workflow>.md` |
| Path rules | `.codebuddy/rules/<rule>.md` |
| MCP servers | `.mcp.json` |
| Skills of the framework | `.codebuddy/skills/<skill>/SKILL.md` |

The roles are `leader`, `spec-author`, `implementer`, and `reviewer`. The workflows are `feature` and `hotfix`, and `/feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

koder also adds the personal files of CodeBuddy to `.gitignore`: `.codebuddy/settings.local.json`, `CODEBUDDY.local.md`.

## What is not supported

Nothing is missing: koder writes every piece of the harness.

## Good to know

- CodeBuddy asks you to approve the MCP servers of a project the first time it connects to them.

## Official documentation

- <https://www.codebuddy.ai/docs/cli/memory>
- <https://www.codebuddy.ai/docs/cli/sub-agents>
- <https://www.codebuddy.ai/docs/cli/slash-commands>
- <https://www.codebuddy.ai/docs/cli/mcp>
- <https://www.codebuddy.ai/docs/cli/skills>
