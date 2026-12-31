<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# Trae

```bash
npx koder-cli add --agent trae
```

**Documented.** The file paths and formats follow the [official documentation](#official-documentation) of Trae. koder does not run the agents, and we have not tested how Trae behaves with these files.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md` |
| Roles | `.trae/agents/<role>.md` |
| Workflows | `.trae/commands/<workflow>.md` |
| Path rules | `.trae/rules/<rule>.md` |
| MCP servers | `.trae/mcp.json` |
| Skills of the framework | `.trae/skills/<skill>/SKILL.md` |

The roles are `leader`, `spec-author`, `implementer`, and `reviewer`. The workflows are `feature` and `hotfix`, and `/feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

## What is not supported

Nothing is missing: koder writes every piece of the harness.

## Good to know

- Turn on three things in the Trae settings: "Include AGENTS.md in the context" (Rules & Memories), "Enable Subagents Directory" (Beta) and the project MCP servers (MCP).

## Official documentation

- <https://docs.trae.ai/ide/rules>
- <https://docs.trae.ai/ide/subagents>
- <https://docs.trae.ai/ide/slash-commands>
- <https://docs.trae.ai/ide/add-mcp-servers>
- <https://docs.trae.ai/ide/skills>
