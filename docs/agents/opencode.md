<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# OpenCode

```bash
npx @koder-spa/koder add --agent opencode
```

**Verified.** We opened a generated project with the real program.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md` |
| Roles | `.opencode/agents/<role>.md` |
| Workflows | `.opencode/commands/<workflow>.md` |
| Path rules | koder writes nothing |
| MCP servers | `opencode.json` |
| Skills of the framework | `.agents/skills/<skill>/SKILL.md` |

The roles are `leader`, `spec-author`, `implementer`, and `reviewer`. The workflows are `feature` and `hotfix`, and `/feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

## What is not supported

koder does not write path rules for OpenCode.

## Official documentation

- <https://opencode.ai/docs/agents/>
- <https://opencode.ai/docs/commands/>
- <https://opencode.ai/docs/mcp-servers/>
- <https://opencode.ai/config.json>
