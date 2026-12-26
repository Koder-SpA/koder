---
description: How to write SwiftUI views and Swift code in this iOS app
paths:
  - "**/*.swift"
---

# SwiftUI

- Keep views small and `body` free of side effects and slow work. Start asynchronous work with `.task`, which cancels it when the view goes away.
- State that a view owns is `@State` and private. Share models with `@Observable`, and use the environment for what many views need.
- Code that changes the interface runs on the `@MainActor`. Heavy work does not.
- Avoid `!`, `try!` and `as!` outside tests. Avoid cycles with `[weak self]` in closures that an object keeps.
- Give a stable identity to the items of a `List` or a `ForEach`, never their index.
- Use the text styles of the system, so that Dynamic Type works, and colors that adapt to dark mode. Texts for people go in the String Catalog.
- Every control needs an accessibility label and a touch area of at least 44 points.
- Handle the loading, empty, error and offline states. Ask for a permission only when the user needs it, and handle a refusal.
