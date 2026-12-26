### Conventions

- This is a client app: everything in the bundle is public, and so is every `VITE_*` variable. Secrets and authorization belong to the backend.
- Compute values during render. Use `useEffect` only to synchronize with something outside React.
- Validate the data that comes from the network, the URL and the browser storage.
- TypeScript is strict. Narrow `unknown` instead of using `any`.
- Read `DESIGN.md` before changing the interface.

---

- React: https://react.dev, with an index for agents in https://react.dev/llms.txt. Vite: https://vite.dev, with https://vite.dev/llms.txt. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
