### Conventions

- Vue components use `<script setup lang="ts">` and the Composition API. Rely on auto-imports, and look in `.nuxt/imports.d.ts` when a name is not clear.
- Fetch data for a page with `useFetch` or `useAsyncData`, so that it is not requested again in the browser. Use `$fetch` for actions of the user.
- Shared state lives in `useState` or in the store of the project. A `ref` at the top level of a module leaks between users on the server.
- Secrets live in the private part of `runtimeConfig`. Everything under `runtimeConfig.public` reaches the browser.
- Treat every file in `server/` as a public endpoint: validate the input and check authorization in each one.
- Read `DESIGN.md` before changing the interface.

---

- Nuxt: https://nuxt.com/docs, with an index for agents in https://nuxt.com/llms.txt. The `nuxt` MCP server searches it. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
