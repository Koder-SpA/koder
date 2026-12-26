---
description: How to write Spring Boot controllers, services and repositories
paths:
  - "**/src/main/java/**/*.java"
  - "**/src/main/kotlin/**/*.kt"
---

# Spring Boot

- Decide on purpose whether each endpoint is public, and check that the current user may access the record, not only the route.
- Put `@Transactional` on the service method that owns the operation. It does nothing on private methods or on calls inside the same class.
- Pass parameters to queries. Never join strings into JPQL or SQL.
- Avoid a query inside a loop: use a fetch join, an entity graph or a projection.
- Set timeouts in every HTTP client.
- Test a controller with `@WebMvcTest` and a repository with `@DataJpaTest`. Use `@SpringBootTest` only when the whole application matters.
