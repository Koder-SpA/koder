---
description: How to write Swift code
paths:
  - "**/*.swift"
---

# Swift

- Name things as the API Design Guidelines say: clear at the point of use, without repeating the type.
- Prefer `struct` and `enum` to classes, and `let` to `var`. Mark a class `final` unless it is made for inheritance.
- Avoid `!`, `try!` and `as!` outside tests. Throw an error that the caller can understand.
- Use `async` functions and task groups instead of callbacks, protect shared state with an actor, and respect cancellation.
- Types that cross a concurrency boundary are `Sendable`.
- Validate input from files, the network and arguments before using it.
