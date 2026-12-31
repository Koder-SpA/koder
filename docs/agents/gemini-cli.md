<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# Gemini CLI

```bash
npx koder-cli add --agent gemini-cli
```

**Documented.** The file paths and formats follow the [official documentation](#official-documentation) of Gemini CLI. koder does not run the agents, and we have not tested how Gemini CLI behaves with these files.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md` |
| Roles | `.gemini/agents/<role>.md` |
| Workflows | `.gemini/commands/<workflow>.toml` |
| Path rules | koder writes nothing |
| MCP servers | `.gemini/settings.json` |
| Skills of the framework | `.agents/skills/<skill>/SKILL.md` |
| Other settings | `context` in `.gemini/settings.json` |

The roles are `leader`, `spec-author`, `implementer`, and `reviewer`. The workflows are `feature` and `hotfix`, and `/feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

## What is not supported

koder does not write path rules for Gemini CLI.

## Official documentation

- <https://geminicli.com/docs/cli/gemini-md/>
- <https://geminicli.com/docs/core/subagents/>
- <https://geminicli.com/docs/cli/custom-commands/>
- <https://geminicli.com/docs/tools/mcp-server/>
