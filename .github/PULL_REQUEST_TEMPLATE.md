## What changes

<!-- What it does and why. Link the issue if there is one. -->

## How it was tested

<!-- The commands you ran and what you saw. For an agent or a framework: which version of the real program, or "docs only". -->

## Checklist

- [ ] `pnpm check` passes.
- [ ] Each commit is signed off with `git commit -s`, which certifies the [DCO](https://github.com/Koder-SpA/koder/blob/main/DCO.md).
- [ ] There is nothing private: no clients, credentials or local paths.

Changes in `harness/` and `src/agents/` get an extra review, because koder writes them into other people's repositories. Every external pull request needs the approval of the owner, and it can take a week or more.
