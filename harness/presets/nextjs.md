### Conventions

- App Router: components are Server Components unless they need state, effects or browser APIs. Keep `"use client"` at the edges.
- Only `NEXT_PUBLIC_*` variables may reach the browser. Everything in them is public.
- Treat Server Actions and route handlers as public endpoints: validate the input and check authorization inside each one.
- TypeScript is strict. Narrow `unknown` instead of using `any`.
- Read `DESIGN.md` before changing the interface.

---

- Next.js: read the guides bundled with the installed version in `node_modules/next/dist/docs/` first, then https://nextjs.org/docs. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
