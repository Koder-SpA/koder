<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# Claude Code

```bash
npx @koder-spa/koder add --agent claude-code
```

**Verified.** We opened a generated project with the real program.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md`, imported in `CLAUDE.md` |
| Roles | `.claude/agents/<role>.md` |
| Workflows | `.claude/commands/<workflow>.md` |
| Path rules | `.claude/rules/<rule>.md` |
| MCP servers | `.mcp.json` |
| Skills of the framework | `.claude/skills/<skill>/SKILL.md` |
| Other settings | `permissions` in `.claude/settings.json` |

The roles are `leader`, `spec-author`, `implementer`, and `reviewer`. The workflows are `feature` and `hotfix`, and `/feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

koder also adds the personal files of Claude Code to `.gitignore`: `.claude/settings.local.json`, `CLAUDE.local.md`.

## What is not supported

Nothing is missing: koder writes every piece of the harness.

## Official documentation

- <https://code.claude.com/docs/en/memory>
- <https://code.claude.com/docs/en/sub-agents>
- <https://code.claude.com/docs/en/skills>
- <https://code.claude.com/docs/en/mcp>
