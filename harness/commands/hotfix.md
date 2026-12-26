---
description: Fix an urgent bug with the smallest safe change. Use when asked to run the hotfix workflow.
argument-hint: "[what is broken]"
---

Fix this bug: {{arguments}}

Delegate each step to the subagent with that name. If subagents are not available, do the steps yourself in the same order.

1. **leader**: confirm that it is a bug and not a missing feature. Reproduce it or point to the code that proves it, and name the root cause.
2. **implementer**: add a test that fails because of the bug, then make the smallest change that fixes the cause. No refactors.
3. **reviewer**: check that the fix covers the cause and that what already worked still works.

If the fix changes a contract, run **spec-author** before implementer.

Finish with the root cause, the fix, the checks that ran with their results, and how to undo the change. Commit, push or open a pull request only if the user asked for it.
