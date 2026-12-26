---
description: How to write Go code
paths:
  - "**/*.go"
---

# Go

- Format with `gofmt`. Follow the names and the package layout that the module already has.
- Check every error. Wrap it with `%w` when the caller may need it, and compare with `errors.Is` or `errors.As`.
- Close what you open with `defer`, right after checking the error.
- Set timeouts in HTTP servers and clients. The defaults wait forever.
- Pass values to SQL as parameters, never inside the text of the query.
- Write table-driven tests with `t.Run`, and use `httptest` for handlers.
