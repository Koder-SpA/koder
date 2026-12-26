### Conventions

- Pages send no JavaScript by default. Add a `client:*` directive only to the smallest component that needs it, and prefer `client:visible` or `client:idle` to `client:load`.
- Content lives in content collections with a schema. Do not read Markdown files by hand.
- Only `PUBLIC_*` variables may reach the browser. Everything in them is public.
- Treat endpoints and Astro Actions as public: validate the input and check authorization inside each one.
- Use `<Image />` from `astro:assets` for local images, with a real `alt`.
- Read `DESIGN.md` before changing the interface.

---

- Astro: https://docs.astro.build. The `astro-docs` MCP server searches it. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
