---
description: How to write Laravel controllers, models, jobs and migrations
paths:
  - "app/**/*.php"
  - "routes/**/*.php"
  - "database/migrations/**/*.php"
---

# Laravel

- Validate in a form request and use only `$request->validated()`. Never pass `$request->all()` to a model.
- Authorize each action with a policy, and look for records through the relations of the current user.
- Never build SQL from strings, and never print user content with `{!! !!}`.
- A migration must be safe on a table with data. Split renames and removals into steps.
- Use `DB::transaction` when several writes must succeed together, and dispatch jobs after the commit.
- Cover each route with a feature test, including the case without permission. Use factories and fakes, not real services.
