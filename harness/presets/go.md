### Conventions

- Prefer the standard library. Add a dependency only when it saves real work, and say why.
- Handle every error once: return it with context (`fmt.Errorf("load user: %w", err)`) or log it, not both. Do not `panic` for expected errors.
- Pass `context.Context` as the first parameter to anything that waits, and respect its cancellation.
- Every goroutine has an owner that knows how it ends. Run `go test -race ./...` after changing concurrent code.
- Keep packages small and named after what they provide. Code that other modules must not import lives in `internal/`.
- Define an interface where it is used, not where it is implemented.

---

- Go: https://go.dev/doc and https://pkg.go.dev, or `go doc <package>` for the installed version. The Go team also has an experimental MCP server, `gopls mcp`, for those who have `gopls` installed.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
