---
description: How to write pages and components in this Astro site
paths:
  - "src/**/*.astro"
  - "src/**/*.mdx"
---

# Pages and components

- Prefer an `.astro` component. Use one of another framework only when it needs state in the browser.
- Type the props with `interface Props` and read them from `Astro.props`.
- Fetch data in the frontmatter. It runs at build time, or on the server in pages rendered on demand.
- Never use `set:html` with content that a user can change.
- Each page has one `h1`, a title and a description. Reuse the layouts in `src/layouts`.
- Use semantic HTML. Every input needs a label, and every icon-only button needs an accessible name.
- Read `DESIGN.md` before choosing colors, spacing or type, and reuse existing components first.
