<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# Pi

```bash
npx @koder-spa/koder add --agent pi
```

**Verified.** We opened a generated project with the real program.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md` |
| Roles | `.pi/agents/<role>.md` |
| Workflows | `.pi/prompts/<workflow>.md` |
| Path rules | koder writes nothing |
| MCP servers | `.pi/mcp.json` |
| Skills of the framework | `.agents/skills/<skill>/SKILL.md` |

The roles are `leader`, `spec-author`, `implementer`, and `reviewer`. The workflows are `feature` and `hotfix`, and `/feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

## What is not supported

koder does not write path rules for Pi.

## Good to know

- Pi loads .pi/ only after you trust the project. It has no subagents of its own: .pi/agents needs the official subagent extension. Without it, the workflows run each role in order.

## Official documentation

- <https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/configuration.md>
- <https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/prompt-templates.md>
- <https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/mcp.md>
- <https://github.com/earendil-works/pi/blob/main/packages/coding-agent/examples/extensions/subagent/README.md>
