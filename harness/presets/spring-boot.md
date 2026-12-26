### Conventions

- One package per feature. Controllers handle transport, services hold the business rules, and repositories read and write data.
- Inject dependencies through the constructor, and keep the fields `final`.
- Requests and responses are records, never entities. Validate them with `@Valid`.
- Return errors as `ProblemDetail` from one `@RestControllerAdvice`, without internal messages or stack traces.
- Let Spring Boot choose the versions of the dependencies it manages. Do not upgrade Spring Boot or Java as part of another change.
- Read settings with `@ConfigurationProperties`, and secrets from the environment. Never log them.

---

- Spring Boot: https://docs.spring.io/spring-boot/, in the version that the build file declares. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
