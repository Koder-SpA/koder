### Conventions

- Follow the recommended architecture: Compose screens, a `ViewModel` that exposes state as a `StateFlow`, and repositories for the data.
- New screens use Jetpack Compose. Do not migrate the existing views as part of another change.
- Versions live in `gradle/libs.versions.toml`. Kotlin, Compose, KSP and the Android Gradle plugin must be compatible, so do not upgrade one of them as part of another change.
- `test` runs on the computer. The tests in `androidTest` need an emulator or a device: `./gradlew connectedDebugAndroidTest`. Say it when you could not run them.
- Add a permission to `AndroidManifest.xml` only with the feature that needs it. Check also the ones that a new library adds.
- An exported activity, service or receiver accepts input from any app. Export only what must be public, and validate its intents and deep links.
- Everything in the app can be read by its users, so it has no secrets. Authorization belongs to the backend. That includes `BuildConfig` and the resources. Encrypt tokens with a key of the Keystore.
- If the release build uses R8, test that build after adding a library that uses reflection.
- Never create, read, print or commit signing keys, certificates, provisioning profiles or their passwords. Do not change the application id, the signing setup or the version unless the user asks.
- Do not upload a build to a store, TestFlight or a testing service unless the user asks for it. It reaches real people.
- Never commit `build/`, `.gradle/`, `local.properties` or files such as `.apk` and `.aab`.
- Read `DESIGN.md` before changing the interface.

---

- Android: https://developer.android.com. Add `.md.txt` to the address of a page to read it as Markdown. With the Android CLI, `android docs search` finds pages. The `kotlinlang` MCP server searches the documentation of the language. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
