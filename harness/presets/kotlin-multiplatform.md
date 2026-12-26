### Conventions

- Put business rules, data and state in `commonMain`. Use `expect` and `actual`, or an interface, only for what a platform must do.
- Choose libraries that support every target of the shared module. A library for the JVM does not work in `commonMain`.
- Versions live in `gradle/libs.versions.toml`. Kotlin, Compose, KSP and the Android Gradle plugin must be compatible, so do not upgrade one of them as part of another change.
- `allTests` runs the tests of the targets that this computer supports. Tests for iOS need macOS, so say it when you could not run them.
- While developing, build one target, such as `linkDebugFrameworkIosSimulatorArm64`. Release frameworks take much longer.
- After changing the public API of the shared module, build the iOS app too. Swift sees it with other names and types.
- Add a permission to `Info.plist` or `AndroidManifest.xml` only with the feature that needs it, and explain why in the text that the user sees.
- Everything in the app can be read by its users, so it has no secrets. Authorization belongs to the backend. That includes `BuildConfig`. Keep tokens in the Keychain and the Keystore.
- Never create, read, print or commit signing keys, certificates, provisioning profiles or their passwords. Do not change the application id, the signing setup or the version unless the user asks.
- Do not upload a build to a store, TestFlight or a testing service unless the user asks for it. It reaches real people.
- Read `DESIGN.md` before changing the interface.

---

- Kotlin Multiplatform: https://kotlinlang.org/docs/multiplatform/get-started.html. The `kotlinlang` MCP server searches it. The `klibs` MCP server finds the libraries of https://klibs.io, with their targets and their latest version. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
