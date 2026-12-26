# Security

## Report a vulnerability

Please do not open a public issue. Use [private vulnerability reporting](https://github.com/Koder-SpA/koder/security/advisories/new) on GitHub. Include the version, the steps to reproduce it and the impact. Only the latest version gets fixes.

## What koder does on your computer

- It reads files inside the project you point it to. `doctor` does not follow symlinks when it scans agent folders.
- `new` and `add` write only inside the project, and they refuse to write through a symlink that leaves it.
- `new` runs the official generator of the framework. `new` and `add` run `npx skills add`. Each command is printed first. They download code from npm and GitHub, so review the skills before you use them.
- `doctor` runs nothing, unless you pass `--code-health`. Then it runs the lint script of the project and the copy of React Doctor installed in it.
- koder makes no network requests of its own and has no telemetry.

## About the credential check

`koder doctor` looks for common credential formats in the configuration of your agents, except in files that Git ignores. It is not a complete secret scanner, and a clean report does not prove that a repository has no secrets.
