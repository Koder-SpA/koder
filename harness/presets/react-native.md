### Conventions

- This app uses the React Native Community CLI, without Expo. Its native projects in `ios/` and `android/` belong to the team, so edit them with care.
- Run the app with the `ios` and `android` scripts, on a simulator or an emulator. A change in native code or in a native package needs a new build, not only a reload.
- Before adding a package with native code, check that it supports the New Architecture and the installed version of React Native.
- Add a permission to `Info.plist` or `AndroidManifest.xml` only with the feature that needs it, and explain why in the text that the user sees.
- Everything in the app can be read by its users, so it has no secrets. Authorization belongs to the backend. Keep tokens in the Keychain and the Keystore, never in `AsyncStorage`.
- Treat deep links and their parameters as untrusted input.
- Never create, read, print or commit signing keys, certificates, provisioning profiles or their passwords. Do not change the application id, the signing setup or the version unless the user asks.
- Do not upload a build to a store, TestFlight or a testing service unless the user asks for it. It reaches real people.
- Never commit `Pods/`, `build/`, `.gradle/` or files such as `.apk`, `.aab` and `.ipa`.
- Read `DESIGN.md` before changing the interface.

---

- React Native: https://reactnative.dev/docs/getting-started, in the version that `package.json` declares. To upgrade, follow https://react-native-community.github.io/upgrade-helper/. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
