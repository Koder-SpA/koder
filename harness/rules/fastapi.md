---
description: How to write FastAPI routes, models and dependencies
paths:
  - "**/main.py"
  - "**/routers/**/*.py"
  - "**/routes/**/*.py"
  - "**/api/**/*.py"
  - "**/dependencies.py"
---

# Routes

- Every route declares its input and its response with types. Never return a database object that has private fields.
- Inject the session, the settings and the current user with `Depends`. Do not create them inside a route.
- A route handles transport only: input, status code and output. Business rules live in functions that know nothing about HTTP.
- Do not block the event loop: no `requests`, `time.sleep` or synchronous database driver inside `async def`.
- Raise `HTTPException` for expected errors, and never return internal errors or stack traces to the client.
- Decide on purpose whether each new route is public or needs authentication, and cover that with a test.
