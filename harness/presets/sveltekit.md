### Conventions

- Use runes (`$state`, `$derived`, `$props`), not the syntax of older versions, unless the file already uses it.
- Load data in `load` functions and change it with form actions or remote functions. Code that needs secrets goes in `+page.server.ts`, `+server.ts` or `$lib/server`.
- Only variables that start with `PUBLIC_` may reach the browser. Everything in them is public.
- Treat form actions, remote functions and `+server.ts` as public endpoints: validate the input and check authorization inside each one.
- Never keep the data of a user in a variable of a server module, because all requests share it.
- Read `DESIGN.md` before changing the interface.

---

- Svelte and SvelteKit: https://svelte.dev/docs, with an index for agents in https://svelte.dev/llms.txt. The `svelte` MCP server searches it and checks components. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
