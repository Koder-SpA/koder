### Conventions

- Keep the public API small. Everything is `internal` until another module needs it, and a change in something `public` can break who uses the package.
- Prefer the standard library and Foundation. Add a dependency only when it saves real work, and say why.
- `Package.swift` declares the oldest version of Swift and of each platform that the package supports. Do not raise them as part of another change.
- Do not lower the strictness of the concurrency checks, or silence them with `@unchecked Sendable` or `nonisolated(unsafe)`, only to make the code compile.
- If the package supports Linux, do not use frameworks that only Apple has without `#if canImport`.
- Document public symbols with `///`, and write tests with the framework that the package already uses.
- Never commit `.build/` or `.swiftpm/`.

---

- Swift: https://docs.swift.org and the API Design Guidelines in https://www.swift.org/documentation/api-design-guidelines/. Package manager: https://docs.swift.org/swiftpm/documentation/packagemanagerdocs/.
- On macOS, Xcode ships skills written by Apple, such as the one that moves tests to Swift Testing. `xcrun agent skills export` in Xcode 27, or `xcrun mcpbridge run-agent skills export` in Xcode 26, copies them to a folder. Suggest it to the user instead of running it, because it can need Xcode open.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
