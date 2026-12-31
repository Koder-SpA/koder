<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# Mistral Vibe

```bash
npx koder-cli add --agent mistral-vibe
```

**Documented.** The file paths and formats follow the [official documentation](#official-documentation) of Mistral Vibe. koder does not run the agents, and we have not tested how Mistral Vibe behaves with these files.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md` |
| Roles | `.vibe/agents/<role>.toml` |
| Workflows | `.agents/skills/<workflow>/SKILL.md` |
| Path rules | koder writes nothing |
| MCP servers | `.vibe/config.toml` |
| Skills of the framework | `.agents/skills/<skill>/SKILL.md` |

The roles are `leader`, `spec-author`, `implementer`, and `reviewer`. The workflows are `feature` and `hotfix`, and `/feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

## What is not supported

koder does not write path rules for Mistral Vibe.

## Good to know

- Vibe reads AGENTS.md, .vibe/ and the project skills only in folders that you trust. Its subagents cannot use MCP servers.

## Official documentation

- <https://docs.mistral.ai/vibe/code/cli/agents>
- <https://docs.mistral.ai/vibe/code/cli/skills>
- <https://docs.mistral.ai/vibe/code/cli/mcp-servers>
- <https://docs.mistral.ai/vibe/code/cli/configuration-reference>
