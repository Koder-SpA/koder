### Conventions

- Follow the conventions of Rails for names, folders and REST routes. Create files with `bin/rails generate`.
- Keep controllers thin: find what the current user may see, call the model and answer. Accept only the parameters you expect with `params.expect` or `permit`.
- Change the database only through migrations that can be rolled back. Never edit one that has already been applied, and commit `db/schema.rb` with it.
- Put constraints in the database too, not only in validations. Load relations with `includes` when a loop reads them.
- Keep secrets in the encrypted credentials or in the environment. Never print them or commit `config/*.key`.
- When `bin/ci` exists, it runs every check of the project. Run it before a large change is done.

---

- Rails: https://guides.rubyonrails.org and https://api.rubyonrails.org, in the version that the project uses. Do not rely on memory, because APIs change between versions.
- Other libraries: use the official documentation for the installed version. The `context7` MCP server can fetch it.
