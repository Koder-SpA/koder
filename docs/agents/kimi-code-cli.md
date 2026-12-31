<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# Kimi Code

```bash
npx koder-cli add --agent kimi-code-cli
```

**Documented.** The file paths and formats follow the [official documentation](#official-documentation) of Kimi Code. koder does not run the agents, and we have not tested how Kimi Code behaves with these files.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md` |
| Roles | `.kimi-code/agents/<role>.md` |
| Workflows | `.agents/skills/<workflow>/SKILL.md` |
| Path rules | koder writes nothing |
| MCP servers | `.kimi-code/mcp.json` |
| Skills of the framework | `.agents/skills/<skill>/SKILL.md` |

The roles are `leader`, `spec-author`, `implementer`, and `reviewer`. The workflows are `feature` and `hotfix`, and `/skill:feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

## What is not supported

koder does not write path rules for Kimi Code.

## Good to know

- Kimi Code connects the MCP servers of a project only after you trust it. Start a workflow with /skill:feature or /skill:hotfix.

## Official documentation

- <https://moonshotai.github.io/kimi-code/en/customization/agents.html>
- <https://moonshotai.github.io/kimi-code/en/customization/skills.html>
- <https://moonshotai.github.io/kimi-code/en/customization/mcp.html>
