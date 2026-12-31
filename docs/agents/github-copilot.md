<!-- Generated from src/agents by "pnpm docs:agents". Do not edit. -->

# GitHub Copilot

```bash
npx koder-cli add --agent github-copilot
```

**Documented.** The file paths and formats follow the [official documentation](#official-documentation) of GitHub Copilot. koder does not run the agents, and we have not tested how GitHub Copilot behaves with these files.

## What koder writes

| Piece | Where |
|---|---|
| Instructions | `AGENTS.md` |
| Roles | `.github/agents/<role>.agent.md` |
| Workflows | `.agents/skills/<workflow>/SKILL.md` |
| Path rules | `.github/instructions/<rule>.instructions.md` |
| MCP servers | `.mcp.json` |
| Skills of the framework | `.agents/skills/<skill>/SKILL.md` |

The roles are `leader`, `spec-author`, `implementer`, and `reviewer`. The workflows are `feature` and `hotfix`, and `/feature` starts the first one. Some frameworks have no path rules or official skills. `npx skills` installs the skills.

koder also adds the personal files of GitHub Copilot to `.gitignore`: `.github/copilot/settings.local.json`.

## What is not supported

Nothing is missing: koder writes every piece of the harness.

## Good to know

- Copilot reads AGENTS.md in VS Code, in Copilot CLI and in the cloud agent and code review of GitHub.com. The chats of GitHub.com, Visual Studio, JetBrains IDEs, Eclipse and Xcode do not. They read .github/copilot-instructions.md, which koder does not write.
- Copilot CLI loads the MCP servers of a project only after you trust its folder. The cloud agent does not read .mcp.json: an administrator adds the servers in the settings of the repository, under Copilot > MCP servers.

## Official documentation

- <https://docs.github.com/en/copilot/reference/custom-instructions-support>
- <https://docs.github.com/en/copilot/reference/custom-agents-configuration>
- <https://docs.github.com/en/copilot/concepts/agents/about-agent-skills>
- <https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers>
- <https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference>
- <https://code.visualstudio.com/docs/agent-customization/custom-instructions>
- <https://code.visualstudio.com/docs/agents/reference/mcp-configuration>
