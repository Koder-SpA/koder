### Conventions

- Separate the interface, the logic and the data. Widgets do not call the network or a database.
- Use the state management and the navigation that the app already has. Do not add a second one.
- Add packages with `flutter pub add`, and commit `pubspec.lock` in an app. Prefer packages that support every platform of the app.
- Generated files, such as `*.g.dart`, come from `dart run build_runner build`. Do not edit them.
- Run the app on a simulator or an emulator after changing a platform folder, a plugin or a permission. Widget tests do not cover them.
- Add a permission to `Info.plist` or `AndroidManifest.xml` only with the feature that needs it, and explain why in the text that the user sees.
- Everything in the app can be read by its users, so it has no secrets. Authorization belongs to the backend. That includes `--dart-define` and files in `assets/`.
- Never create, read, print or commit signing keys, certificates, provisioning profiles or their passwords. Do not change the application id, the signing setup or the version unless the user asks.
- Do not upload a build to a store, TestFlight or a testing service unless the user asks for it. It reaches real people.
- Never commit `build/`, `.dart_tool/` or files such as `.apk`, `.aab` and `.ipa`.
- Read `DESIGN.md` before changing the interface.

---

- Flutter: https://docs.flutter.dev and https://api.flutter.dev. The `dart` MCP server analyzes the project, runs its tests, reads the errors of the running app and searches pub.dev. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
