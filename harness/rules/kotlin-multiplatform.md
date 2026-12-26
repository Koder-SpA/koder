---
description: How to write shared Kotlin code and its platform parts
paths:
  - "**/src/*Main/**/*.kt"
  - "**/src/*Test/**/*.kt"
  - "**/src/main/**/*.kt"
---

# Kotlin Multiplatform

- Common code does not import `java.*`, `android.*` or `platform.*`. Use the Kotlin libraries for dates, files, HTTP and JSON.
- Keep each `actual` small, and test the common code that uses it in `commonTest`.
- Launch coroutines in a scope with an owner, never in `GlobalScope`. Inject the dispatchers.
- An exception that crosses to Swift ends the app unless the function has `@Throws`. Return a result for expected errors.
- In Compose, pass state down and events up, and give keys to the items of a lazy list.
- Handle the loading, empty, error and offline states. Ask for a permission only when the user needs it, and handle a refusal.
- Every control needs a content description or a label, and a touch area of at least 48 dp in Android and 44 points in iOS.
