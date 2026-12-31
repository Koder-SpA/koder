<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# Hermes Agent

```bash
npx koder-cli add --agent hermes-agent
```

**Documented.** The file paths and formats follow the [official documentation](#official-documentation) of Hermes Agent. koder does not run the agents, and we have not tested how Hermes Agent behaves with these files.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md` |
| Roles | koder writes nothing |
| Workflows | `.agents/skills/<workflow>/SKILL.md` |
| Path rules | koder writes nothing |
| MCP servers | koder writes nothing |
| Skills of the framework | `.agents/skills/<skill>/SKILL.md` |

The workflows are `feature` and `hotfix`, and `/feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

## What is not supported

koder does not write roles, path rules, or MCP servers for Hermes Agent.

## Good to know

- Hermes loads project skills after you run "hermes skills trust". Its MCP servers live in ~/.hermes/config.yaml, which koder does not touch: add them with "hermes mcp add".

## Official documentation

- <https://hermesagent.com/docs/user-guide/features/context-files>
- <https://hermesagent.com/docs/user-guide/features/skills>
- <https://hermesagent.com/docs/user-guide/features/mcp>
