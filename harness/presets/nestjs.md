### Conventions

- One folder per feature in `src/`, with its module, controller, service and specs. Extend an existing module before adding another.
- Controllers handle transport. Business rules live in services.
- Validate all input at the edge, and decide on purpose whether each route is public.
- Change the database schema only through versioned migrations. Never edit one that has already been applied.
- Never log tokens, passwords or personal data.
- Follow the module system of the project. In ESM projects, relative imports end in `.js`.

---

- NestJS: https://docs.nestjs.com, with an index for agents in https://docs.nestjs.com/llms.txt. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
