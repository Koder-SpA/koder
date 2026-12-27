<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# Kimi Code

```bash
npx @koder-spa/koder add --agent kimi-code-cli
```

**Verified.** We opened a generated project with the real program.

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
