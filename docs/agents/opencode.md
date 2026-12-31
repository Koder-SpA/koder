<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# OpenCode

```bash
npx koder-cli add --agent opencode
```

**Documented.** The file paths and formats follow the [official documentation](#official-documentation) of OpenCode. koder does not run the agents, and we have not tested how OpenCode behaves with these files.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md` |
| Roles | `.opencode/agents/<role>.md` |
| Workflows | `.opencode/commands/<workflow>.md` |
| Path rules | koder writes nothing |
| MCP servers | `opencode.json` |
| Skills of the framework | `.agents/skills/<skill>/SKILL.md` |

The roles are `leader`, `spec-author`, `implementer`, and `reviewer`. The workflows are `feature` and `hotfix`, and `/feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

## What is not supported

koder does not write path rules for OpenCode.

## Official documentation

- <https://opencode.ai/docs/agents/>
- <https://opencode.ai/v1/docs/agents/>
- <https://opencode.ai/docs/commands/>
- <https://opencode.ai/docs/mcp-servers/>
- <https://opencode.ai/config.json>
