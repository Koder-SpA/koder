---
description: How to write React components in this Next.js app
paths:
  - "app/**/*.tsx"
  - "components/**/*.tsx"
  - "src/**/*.tsx"
---

# Components

- Components are Server Components by default. Add `"use client"` only to the smallest component that needs state, effects or browser APIs.
- Fetch data on the server. Pass client components only the fields they render, because their props are sent to the browser.
- Compute values during render instead of syncing them with `useEffect`.
- Handle the loading, empty and error states, not only the successful one.
- Use semantic HTML. Every input needs a label, and every icon-only button needs an accessible name.
- Read `DESIGN.md` before choosing colors, spacing or type, and reuse existing components first.
