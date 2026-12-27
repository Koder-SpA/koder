<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# Antigravity CLI

```bash
npx @koder-spa/koder add --agent antigravity-cli
```

**Docs only.** We checked the official documentation, but have not run a generated project in the program.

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
