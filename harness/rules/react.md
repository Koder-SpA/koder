---
description: How to write React components in this app
paths:
  - "src/**/*.tsx"
  - "src/**/*.jsx"
---

# Components

- Compute values during render instead of syncing them with `useEffect`.
- Keep state as close as possible to where it is used, and never copy props into state.
- Handle the loading, empty and error states, not only the successful one. Cancel or ignore requests that are out of date.
- Give list items a stable key from the data, not the index.
- Use semantic HTML. Every input needs a label, and every icon-only button needs an accessible name.
- Read `DESIGN.md` before choosing colors, spacing or type, and reuse existing components first.
