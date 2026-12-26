---
description: How to write and change tests
paths:
  - "**/*.test.*"
  - "**/*.spec.*"
  - "**/*.e2e-spec.*"
  - "**/*_test.*"
  - "**/test_*.py"
  - "**/tests/**"
  - "**/spec/**"
  - "**/src/test/**"
  - "**/src/*Test/**"
  - "**/*Tests/**"
---

# Tests

- Test behavior that a user or caller can see, not private details.
- Each test should fail if the behavior it names breaks. For a bug fix, watch it fail first.
- Never weaken an assertion, skip a test or raise a timeout only to make it pass.
- Mock what crosses a network or a clock. Use the real code for everything else.
- Tests never call production services and never need real credentials.
- Keep tests independent: no shared state and no required order.
