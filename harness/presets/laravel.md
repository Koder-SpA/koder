### Conventions

- Follow the folders and names of Laravel, and create files with `php artisan make:*`. Use a feature of the framework before writing your own.
- Validate in form requests and authorize in policies. A controller only connects them with the code that does the work.
- Every model says what can be mass assigned. Load relations with `with()` when a loop reads them.
- Change the database only through migrations. Never edit one that has already been applied.
- Read the environment only in `config/`. Everywhere else use `config()`, because `env()` returns nothing once the configuration is cached.
- Send slow work to a queue, and write jobs that can run twice.

---

- Laravel: https://laravel.com/docs, in the version that the project uses. The `laravel-docs` MCP server searches it, together with the documentation of other Laravel products, so check that a result is about the PHP framework. If Laravel Boost is installed, its `search-docs` tool is faster. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
