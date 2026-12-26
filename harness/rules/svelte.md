---
description: How to write Svelte components in this SvelteKit app
paths:
  - "src/**/*.svelte"
  - "src/**/*.svelte.ts"
---

# Components

- Use `$derived` for values that depend on others. Use `$effect` only to synchronize with something outside Svelte.
- Type the props with `let { name }: Props = $props()`. Pass callbacks and snippets instead of events and slots.
- Code that needs `window` or `document` runs in `onMount`, in `$effect` or behind `browser`.
- Handle the loading, empty and error states. Give `{#each}` a key from the data.
- Never use `{@html}` with content that a user can change.
- Fix the accessibility warnings of the compiler instead of silencing them.
- Read `DESIGN.md` before choosing colors, spacing or type, and reuse existing components first.
