### Conventions

- New screens use SwiftUI. Do not migrate UIKit code as part of another change.
- Prefer the frameworks of Apple. Add other dependencies with Swift Package Manager, and commit `Package.resolved`.
- Do not edit `project.pbxproj` by hand if the project uses synchronized folders: a new file in the folder is enough. If XcodeGen or Tuist creates the project, change its configuration instead.
- Write new unit tests with Swift Testing, and tests of the interface with XCTest. Both run on a simulator.
- Do not lower the strictness of the concurrency checks, or silence them with `@unchecked Sendable` or `nonisolated(unsafe)`, only to make the code compile.
- Check the deployment target before using a new API, and protect it with `#available`.
- Add a permission to `Info.plist` only with the feature that needs it, and explain why in the text that the user sees. Keep `PrivacyInfo.xcprivacy` up to date.
- Everything in the app can be read by its users, so it has no secrets. Authorization belongs to the backend. Keep tokens in the Keychain, never in `UserDefaults`.
- Never create, read, print or commit signing keys, certificates, provisioning profiles or their passwords. Do not change the application id, the signing setup or the version unless the user asks.
- Do not upload a build to a store, TestFlight or a testing service unless the user asks for it. It reaches real people.
- Never commit `DerivedData/`, `xcuserdata/`, `.xcarchive` or `.ipa`.
- Read `DESIGN.md` before changing the interface.

---

- Apple: https://developer.apple.com/documentation, and the Human Interface Guidelines in https://developer.apple.com/design/human-interface-guidelines. Xcode has an official MCP server, `xcrun mcpbridge`, that works while Xcode is open and allows it in its settings. Do not rely on memory, because APIs change between versions.
- Xcode ships skills written by Apple, such as the one about SwiftUI. `xcrun agent skills export` in Xcode 27, or `xcrun mcpbridge run-agent skills export` in Xcode 26, copies them to a folder. Suggest it to the user instead of running it, because it can need Xcode open.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
