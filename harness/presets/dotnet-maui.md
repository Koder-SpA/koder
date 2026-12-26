### Conventions

- Views have the interface, and view models have the state and the commands. Register both in `MauiProgram.cs` and inject them through the constructor.
- `dotnet build` compiles every platform that this computer supports. Add `-f` with one of the `TargetFrameworks` to build only that platform.
- Put view models and services in a library without a platform target, so that a test project can run them on any computer.
- Check the interface on a simulator or an emulator of each platform. Code for one platform lives in `Platforms/`.
- Do not install or update workloads as part of another change, because it affects every project of the computer.
- Add a permission to `Info.plist` or `AndroidManifest.xml` only with the feature that needs it, and explain why in the text that the user sees.
- Everything in the app can be read by its users, so it has no secrets. Authorization belongs to the backend. That includes `appsettings.json`. Keep tokens in `SecureStorage`.
- Never create, read, print or commit signing keys, certificates, provisioning profiles or their passwords. Do not change the application id, the signing setup or the version unless the user asks.
- Do not upload a build to a store, TestFlight or a testing service unless the user asks for it. It reaches real people.
- Never commit `bin/`, `obj/` or files such as `.apk`, `.aab` and `.ipa`.
- Read `DESIGN.md` before changing the interface.

---

- .NET MAUI: https://learn.microsoft.com/dotnet/maui/, in the version of `TargetFrameworks`. The `microsoft-learn` MCP server searches it. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
