### Conventions

- One app per feature. Business rules live in models or plain functions, not in views, templates or signals.
- Change the database only through migrations. Create them with `makemigrations`, review them, and never edit one that has already been applied.
- Filter every query by what the current user may see. Load relations with `select_related` or `prefetch_related` when a loop reads them.
- Validate input with forms or serializers. Never build SQL from strings, and never use `mark_safe` with user content.
- Read secrets from the environment. `DEBUG` stays off and `SECRET_KEY` stays out of the repository in production.

---

- Django: https://docs.djangoproject.com, in the version that the project uses. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
