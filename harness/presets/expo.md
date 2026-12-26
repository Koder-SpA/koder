### Conventions

- Add packages with `npx expo install`, which chooses the version that matches the SDK. Do not edit those versions by hand.
- If `ios/` and `android/` are not in Git, they are generated. Change `app.json` or a config plugin instead of editing them.
- Everything in the app can be read by its users, including `EXPO_PUBLIC_*` variables. Secrets and authorization belong to the backend.
- Keep tokens in `expo-secure-store`, never in `AsyncStorage`.
- Treat deep links and their parameters as untrusted input.
- Do not run `eas build`, `eas submit` or `eas update` unless the user asks for it. They use a paid service or reach real users.
- Read `DESIGN.md` before changing the interface.

---

- Expo: read the major version of `expo` in `package.json` and use https://docs.expo.dev/versions/latest/ for that SDK. The index for agents is https://docs.expo.dev/llms.txt. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
