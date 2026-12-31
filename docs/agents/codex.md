<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# Codex

```bash
npx koder-cli add --agent codex
```

**Documented.** The file paths and formats follow the [official documentation](#official-documentation) of Codex. koder does not run the agents, and we have not tested how Codex behaves with these files.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md` |
| Roles | `.codex/agents/<role>.toml` |
| Workflows | `.agents/skills/<workflow>/SKILL.md` |
| Path rules | koder writes nothing |
| MCP servers | `.codex/config.toml` |
| Skills of the framework | `.agents/skills/<skill>/SKILL.md` |

The roles are `leader`, `spec-author`, `implementer`, and `reviewer`. The workflows are `feature` and `hotfix`, and `$feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

## What is not supported

koder does not write path rules for Codex.

## Good to know

- Codex reads .codex/ only in projects you have marked as trusted. Start a workflow with $feature or $hotfix.

## Official documentation

- <https://learn.chatgpt.com/docs/agent-configuration/subagents>
- <https://learn.chatgpt.com/docs/build-skills>
- <https://learn.chatgpt.com/docs/extend/mcp>
