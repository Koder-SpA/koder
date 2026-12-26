---
description: How to write Angular components, templates and services
paths:
  - "src/**/*.ts"
  - "src/**/*.html"
  - "projects/**/*.ts"
  - "projects/**/*.html"
---

# Components and services

- Use `input()`, `output()` and `model()` instead of decorators, and `computed()` for values that depend on other signals.
- Use `effect()` only to synchronize with something outside Angular, never to copy one signal into another.
- Use `@if`, `@for` with a stable `track`, and `@switch`. Handle the loading, empty and error states.
- Keep templates simple. Move logic to the class, and data access to a service.
- Unsubscribe from observables, for example with `takeUntilDestroyed()` or the `async` pipe.
- Use semantic HTML. Every input needs a label, and every icon-only button needs an accessible name.
- Read `DESIGN.md` before choosing colors, spacing or type, and reuse existing components first.
