<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# Cursor

```bash
npx koder-cli add --agent cursor
```

**Documented.** The file paths and formats follow the [official documentation](#official-documentation) of Cursor. koder does not run the agents, and we have not tested how Cursor behaves with these files.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md` |
| Roles | `.cursor/agents/<role>.md` |
| Workflows | `.agents/skills/<workflow>/SKILL.md` |
| Path rules | `.cursor/rules/<rule>.mdc` |
| MCP servers | `.cursor/mcp.json` |
| Skills of the framework | `.agents/skills/<skill>/SKILL.md` |

The roles are `leader`, `spec-author`, `implementer`, and `reviewer`. The workflows are `feature` and `hotfix`, and `/feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

## What is not supported

Nothing is missing: koder writes every piece of the harness.

## Official documentation

- <https://docs.grok.com/build/agents-window/subagents>
- <https://docs.grok.com/build/agents-window/rules>
- <https://docs.grok.com/build/agents-window/mcp>
- <https://docs.grok.com/build/agents-window/help/customization/skills>
