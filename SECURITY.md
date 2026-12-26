# Security

## Report a vulnerability

Please do not open a public issue, a pull request or a discussion. Use [private vulnerability reporting](https://github.com/Koder-SpA/koder/security/advisories/new) on GitHub, which only the maintainers can read. Include:

- the version of koder, the operating system and the agent or framework;
- the steps to reproduce it, if possible with a small project;
- what an attacker gets.

koder is maintained by a small team. You can expect:

| Step | Time |
|---|---|
| First answer | 7 days |
| Decision: accepted, or the reason why not | 14 days |
| Fix, or a date for it | 30 days, and sooner if it is being exploited |

We publish an advisory with the fix and give you credit, unless you prefer not to appear. Please keep the report private until then. There is no paid reward. Only the latest version gets fixes.

## What counts as a vulnerability

koder writes files in repositories and runs generators, so these are vulnerabilities:

- It writes, changes or deletes something outside the project, for example through a symlink or a path with `..`.
- It loses work: it replaces a file of the user without a decision and a backup.
- A repository that you did not write makes `koder doctor` or `koder add` run a command.
- It runs a command that it did not print first, or a name or an option injects another command.
- A generator, skill or MCP server that it installs is not the official one, or the name can be taken by another person.
- The harness gives an agent more permissions than it says, or its text makes an agent follow instructions from untrusted content.
- It prints or sends a credential.
- Something in our workflows lets a pull request change `main`, a release or the npm package.

These are not, but a normal issue is welcome:

- A vulnerability inside an official generator, a skill or an agent. Report it to its authors, and tell us if koder should stop using it.
- An agent that ignores the rules of the harness. They are instructions, not a sandbox.
- A credential that `koder doctor` did not find. See the last section.

## What koder does on your computer

- It reads files inside the project you point it to. `doctor` does not follow symlinks when it scans agent folders.
- `new` and `add` write only inside the project, and they refuse to write through a symlink that leaves it.
- `new` runs the official generator of the framework. `new` and `add` run `npx skills add`. Each command is printed first. They download code from npm and GitHub, so review the skills before you use them.
- `doctor` runs nothing, unless you pass `--code-health`. Then it runs the lint script of the project and the copy of React Doctor installed in it.
- koder makes no network requests of its own and has no telemetry.

## How releases are published

The npm package is published only by [release.yml](.github/workflows/release.yml), after the owner approves it, and without a stored token. Each version has a [provenance statement](https://docs.npmjs.com/generating-provenance-statements) that links it to its commit. You can check it with `npm audit signatures`.

## About the credential check

`koder doctor` looks for common credential formats in the configuration of your agents, except in files that Git ignores. It is not a complete secret scanner, and a clean report does not prove that a repository has no secrets.
