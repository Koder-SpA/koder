### Conventions

- Declare every input and output with types: Pydantic models for bodies and responses, `Annotated` for parameters. Return a response model, so internal fields never leave by accident.
- Group routes with `APIRouter`, one module per feature. Put shared logic, such as the session or the current user, in dependencies with `Depends`.
- Use `async def` only when everything inside it awaits. For blocking calls use `def`, which FastAPI runs in a thread.
- Decide on purpose whether each route is public, and enforce it with a dependency.
- Test through `TestClient`, and replace external services with `app.dependency_overrides`.
- Read settings from the environment in one place. Never log tokens, passwords or personal data.

---

- FastAPI: https://fastapi.tiangolo.com. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
