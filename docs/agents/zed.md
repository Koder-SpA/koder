<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# Zed

```bash
npx koder-cli add --agent zed
```

**Documented.** The file paths and formats follow the [official documentation](#official-documentation) of Zed. koder does not run the agents, and we have not tested how Zed behaves with these files.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md` |
| Roles | koder writes nothing |
| Workflows | `.agents/skills/<workflow>/SKILL.md` |
| Path rules | koder writes nothing |
| MCP servers | `.zed/settings.json` |
| Skills of the framework | `.agents/skills/<skill>/SKILL.md` |

The workflows are `feature` and `hotfix`, and `/feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

## What is not supported

koder does not write roles or path rules for Zed.

## Good to know

- Zed reads only the first instruction file it finds. If the project has .rules, .cursorrules, .windsurfrules, .clinerules, AGENT.md or .github/copilot-instructions.md, it ignores AGENTS.md.

## Official documentation

- <https://zed.dev/docs/ai/instructions>
- <https://zed.dev/docs/ai/skills>
- <https://zed.dev/docs/ai/mcp>
- <https://zed.dev/docs/reference/all-settings#context-servers>
