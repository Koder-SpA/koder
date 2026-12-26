---
description: How to write Rails controllers, models, jobs and migrations
paths:
  - "app/**/*.rb"
  - "config/routes.rb"
  - "db/migrate/**/*.rb"
---

# Rails

- Start each query from the current user or account. `Model.find(params[:id])` alone lets anyone read any record.
- Never build SQL from strings, and never use `html_safe` or `raw` with user content.
- A migration must be safe on a table with data and while the previous version of the code still runs. Split renames and removals into steps.
- Use callbacks only for the state of the record itself. Send emails and call services from a job or from the caller.
- Jobs can run twice, so write them to give the same result. Pass records or ids, not large objects.
- Cover each endpoint with a request or integration test, including the case without permission.
