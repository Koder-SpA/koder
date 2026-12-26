---
description: How to write Django models, views and migrations
paths:
  - "**/models.py"
  - "**/models/**/*.py"
  - "**/views.py"
  - "**/views/**/*.py"
  - "**/serializers.py"
  - "**/migrations/*.py"
---

# Models, views and migrations

- After changing a model, create the migration in the same change. `python manage.py makemigrations --check` must find nothing to add.
- A migration must be safe on a table with data and while the previous version of the code still runs. Split renames and removals into steps.
- Put constraints in the database, not only in forms: `UniqueConstraint`, `CheckConstraint` and foreign keys.
- Start each view from the objects that the current user may access. An id in the URL proves nothing.
- Use `transaction.atomic` when several writes must succeed together, and call external services after the commit.
- Avoid a query inside a loop. Check the number of queries with `assertNumQueries` in lists that can grow.
