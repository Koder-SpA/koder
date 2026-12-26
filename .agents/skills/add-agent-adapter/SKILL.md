---
name: add-agent-adapter
description: Add or update a coding agent adapter in src/agents. Use when koder should support a new agent, or when an agent changes the format of its subagents, commands, rules or MCP configuration.
---

# Add an agent adapter

1. Find the id of the agent in `npx skills add --help` or in the documentation of that CLI. The adapter must use the same id.
2. Read the official documentation for project instructions, subagents, commands, skills and MCP. Do not rely on memory or on blog posts.
3. If the CLI of the agent can be installed, create a small project and check that it really loads each file. Documentation can be ahead of the released version. OpenCode, for example, documents a `permissions` list that version 1.19 ignores.
4. Create `src/agents/<id>.ts` and register it in `src/agents/index.ts`. Copy the adapter with the closest formats.
5. Fill in `docs` with the pages you used. Use `notes` for anything the user must do by hand, such as trusting the project. Set `verified` to `cli` only after step 3, and `startsFeature` to what the user types.
6. If the agent has no project commands, use `workflowSkills`. If it has no project file for a piece, leave that piece out and say so in `notes`. Never write to the home folder.
7. Run `pnpm test`. The test that equips an empty project covers every registered adapter.
8. Update the table in `README.md`, and run `pnpm docs:agents` to write the guide of the agent.

Access levels must be enforced by the agent when it can: `read` means no edits and no shell, `check` means no edits, and `write` has no limits.
