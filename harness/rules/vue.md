---
description: How to write Vue components in this Nuxt app
paths:
  - "app/**/*.vue"
  - "components/**/*.vue"
  - "layouts/**/*.vue"
  - "pages/**/*.vue"
---

# Components

- Use `<script setup lang="ts">`, with typed `defineProps` and `defineEmits`. Never change a prop.
- Use `computed` for values that depend on others. Use `watch` only for side effects.
- Code that needs `window` or `document` runs in `onMounted` or inside `<ClientOnly>`. The server and the browser must render the same HTML.
- Handle the loading, empty and error states that `useFetch` returns.
- Give `v-for` a stable `:key` from the data. Never use `v-html` with content that a user can change.
- Use semantic HTML. Every input needs a label, and every icon-only button needs an accessible name.
- Read `DESIGN.md` before choosing colors, spacing or type, and reuse existing components first.
