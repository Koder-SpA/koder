# Contributing

Thank you for helping. You need Node 22.18 or newer and pnpm. The published CLI supports Node 20.12, but the build tools do not.

```bash
pnpm install
pnpm test
pnpm build && node dist/cli.js doctor path/to/a/project
```

Some tests run the real `create-next-app` and `nest new`, so they need the network. Set `KODER_OFFLINE=1` to skip them.

Before you open a pull request, run `pnpm check`. Use [conventional commits](https://www.conventionalcommits.org), such as `feat: add an adapter for Zed`.

## Add an agent

An agent is one file in `src/agents/`. It says where each piece goes, in which format, and which official pages prove it. Check the format in the real CLI when you can, because documentation can be ahead of the release. The steps are in [the add-agent-adapter skill](.agents/skills/add-agent-adapter/SKILL.md), which your own agent can follow.

## Add a framework

A framework is one file in `src/presets/`, plus its conventions in `harness/presets/<id>.md`.

- `detect` must not match projects of other frameworks.
- `generator` runs the official generator without questions and without telemetry or paid services.
- `skills` points only to skills published by the organization of the framework or language. If there are none, leave it as `null`. Community skills are not accepted. Never list a skill that you have not installed and read.
- MCP packages need an exact version, unless the project itself depends on the package. Then npx runs the installed copy.
- `typecheck` must really check the code of a new project. Set `typecheckNeeds` when it needs a file or a package that some projects do not have.
- `ecosystem` says which language it uses, when it is not Node.js. `tasks` changes the commands that the framework replaces, and `requires` lists the programs that its generator needs.

Register it in `src/presets/index.ts` before `generic`, and add a test in `test/integration/new.test.ts`.

## Add a language

A language is one file in `src/ecosystems/`. It says which files declare a project, how to install, test, lint and build it, and which checks `koder doctor` may ask for. List only commands that exist in the project, and ask only for checks that every team in that language would expect. Register it in `src/ecosystems/index.ts`, and add a project to `test/integration/ecosystems.test.ts`.

## Add a doctor rule

Add it to `src/doctor/rules.ts`, implement it in `src/doctor/rules/` and test both a project that breaks it and one that does not. A good rule:

- finds something that makes agents work worse, not a matter of taste;
- tells the reader exactly what to change;
- has no false positives in a healthy project;
- does not repeat what a linter already checks.

Run `pnpm test -u` to update `docs/doctor.md`.

## Change the harness

The text in `harness/` is loaded in every session of every project that uses koder, so each line has a cost. Keep it short, general and useful for any team. Do not mention companies, clients, internal tools or local paths. A test checks this.
