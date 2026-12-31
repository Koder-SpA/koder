<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# Antigravity CLI

```bash
npx koder-cli add --agent antigravity-cli
```

**Documented.** The file paths and formats follow the [official documentation](#official-documentation) of Antigravity CLI. koder does not run the agents, and we have not tested how Antigravity CLI behaves with these files.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md` |
| Roles | `.agents/agents/<role>.md` |
| Workflows | `.agents/skills/<workflow>/SKILL.md` |
| Path rules | `.agents/rules/<rule>.md` |
| MCP servers | `.agents/mcp_config.json` |
| Skills of the framework | `.agents/skills/<skill>/SKILL.md` |

The roles are `leader`, `spec-author`, `implementer`, and `reviewer`. The workflows are `feature` and `hotfix`, and `/feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

## What is not supported

Nothing is missing: koder writes every piece of the harness.

## Official documentation

- <https://antigravity.google/docs/customization-discovery>
- <https://antigravity.google/docs/rules>
- <https://antigravity.google/docs/subagents>
- <https://antigravity.google/docs/skills>
- <https://antigravity.google/docs/mcp>
