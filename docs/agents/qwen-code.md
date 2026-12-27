<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# Qwen Code

```bash
npx @koder-spa/koder add --agent qwen-code
```

**Verified.** We opened a generated project with the real program.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md` |
| Roles | `.qwen/agents/<role>.md` |
| Workflows | `.qwen/commands/<workflow>.md` |
| Path rules | `.qwen/rules/<rule>.md` |
| MCP servers | `.qwen/settings.json` |
| Skills of the framework | `.agents/skills/<skill>/SKILL.md` |

The roles are `leader`, `spec-author`, `implementer`, and `reviewer`. The workflows are `feature` and `hotfix`, and `/feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

koder also adds the personal files of Qwen Code to `.gitignore`: `.qwen/QWEN.local.md`.

## What is not supported

Nothing is missing: koder writes every piece of the harness.

## Good to know

- Qwen Code asks you to approve the MCP servers of a project the first time, or run "qwen mcp approve <name>".

## Official documentation

- <https://qwenlm.github.io/qwen-code-docs/en/users/features/memory/>
- <https://qwenlm.github.io/qwen-code-docs/en/users/features/sub-agents/>
- <https://qwenlm.github.io/qwen-code-docs/en/users/features/commands/>
- <https://qwenlm.github.io/qwen-code-docs/en/users/features/rules/>
- <https://qwenlm.github.io/qwen-code-docs/en/users/features/mcp/>
