### Conventions

- This is a web app inside a native shell. After changing web code or a plugin, build it and run `npx cap sync` before opening the native project.
- `ios/` and `android/` are source code and belong in Git, but the web files that `cap sync` copies into them do not. Never edit those copies.
- Use the official Capacitor plugins before a community one. All the `@capacitor/*` packages share the same major version.
- Call native features only through a plugin, and give the web version a fallback with `Capacitor.isNativePlatform()`.
- Test in the browser first, and then on a simulator or an emulator. The `test` script can include Playwright, which needs `npx playwright install` once.
- Add a permission to `Info.plist` or `AndroidManifest.xml` only with the feature that needs it, and explain why in the text that the user sees.
- Everything in the app can be read by its users, so it has no secrets. Authorization belongs to the backend. `Preferences` and `localStorage` are not encrypted, so do not keep tokens there.
- Do not set `server.url` or `cleartext` in the Capacitor configuration of a release.
- Never create, read, print or commit signing keys, certificates, provisioning profiles or their passwords. Do not change the application id, the signing setup or the version unless the user asks.
- Do not upload a build to a store, TestFlight or a testing service unless the user asks for it. It reaches real people.
- Read `DESIGN.md` before changing the interface.

---

- Ionic: https://ionicframework.com/docs. Capacitor: https://capacitorjs.com/docs, in the version that `package.json` declares. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
