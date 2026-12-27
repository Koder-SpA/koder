<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# Kiro

```bash
npx @koder-spa/koder add --agent kiro-cli
```

**Docs only.** We checked the official documentation, but have not run a generated project in the program.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md` |
| Roles | `.kiro/agents/<role>.md` |
| Workflows | `.kiro/skills/<workflow>/SKILL.md` |
| Path rules | `.kiro/steering/<rule>.md` |
| MCP servers | `.kiro/settings/mcp.json` |
| Skills of the framework | `.agents/skills/<skill>/SKILL.md` |

The roles are `leader`, `spec-author`, `implementer`, and `reviewer`. The workflows are `feature` and `hotfix`, and `/feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

## What is not supported

Nothing is missing: koder writes every piece of the harness.

## Good to know

- Kiro CLI loads the framework skills from .agents/skills. Kiro IDE and Kiro Web read only .kiro/skills, so copy there the ones you want in them.

## Official documentation

- <https://kiro.dev/docs/steering>
- <https://kiro.dev/docs/custom-agents/configuration-reference>
- <https://kiro.dev/docs/skills>
- <https://kiro.dev/docs/mcp/configuration>
