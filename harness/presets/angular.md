### Conventions

- Follow the style that the installed version recommends: standalone components, signals for state, `inject()` and the native control flow (`@if`, `@for`).
- Generate components, services and routes with `ng generate`, so that names and files follow the workspace.
- Load feature routes lazily. Keep HTTP calls and business rules in services, not in components.
- Everything in the bundle is public, including the environment files. Secrets and authorization belong to the backend.
- Never bypass the sanitizer with `bypassSecurityTrust*` for content that a user can change.
- Read `DESIGN.md` before changing the interface.

---

- Angular: https://angular.dev, with an index for agents in https://angular.dev/llms.txt. The `angular-cli` MCP server searches it and returns the best practices of the installed version. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
