---
description: How to write NestJS modules, controllers and services
paths:
  - "src/**/*.module.ts"
  - "src/**/*.controller.ts"
  - "src/**/*.service.ts"
---

# Modules

- Keep one folder per feature, with its module, controller, service and specs together.
- Controllers handle transport only: routes, input and output. Business rules live in services.
- Validate every request body, query and parameter at the edge. Never pass raw input to a query.
- Inject dependencies through the constructor. Do not create them inside a service.
- Throw the HTTP exceptions of the framework, and never return internal errors or stack traces to the client.
- Decide on purpose whether each new route is public or needs authentication, and cover that with a test.
