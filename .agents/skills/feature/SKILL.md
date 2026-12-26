---
name: feature
description: Take a feature from request to reviewed change. Use when asked to run the feature workflow.
---

Build this feature: the request in the user's message

Delegate each step to the subagent with that name. If subagents are not available, do the steps yourself in the same order.

1. **leader**: define the goal, acceptance criteria, files to touch and risks. Stop and ask if a missing answer would change the result.
2. **spec-author**: write a short spec. Only when leader asks for one.
3. **implementer**: write the change and its tests, then run the checks in `AGENTS.md`.
4. **reviewer**: review the full diff against the acceptance criteria.

If the reviewer reports FAIL, send the findings back to implementer and review again. After two failed rounds, stop and explain what is blocking.

Finish with a summary: what changed, the checks that ran with their results, and what is still open. Commit, push or open a pull request only if the user asked for it.
