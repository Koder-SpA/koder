# Contributing

Thank you for helping. Everyone here follows the [code of conduct](CODE_OF_CONDUCT.md). You need Node 22.20 or newer, like the published CLI, and pnpm.

```bash
pnpm install
pnpm test
pnpm build && node dist/cli.js doctor path/to/a/project
```

Some tests run the real `create-next-app` and `nest new`, so they need the network. Set `KODER_OFFLINE=1` to skip them.

Before you open a pull request, run `pnpm check`. If it says that a generated file is out of date, run `pnpm generate`. Use [conventional commits](https://www.conventionalcommits.org), such as `feat: add an adapter for Zed`.

## Send a pull request

1. For something big, open an issue first, so that you do not lose work.
2. Fork the repository, and create a branch in your fork.
3. Make one change per pull request, with its test. Sign off each commit with `git commit -s`.
4. Open the pull request against `main`, and fill in the template.

What happens next:

- The checks of an external pull request start only after a maintainer approves them.
- **Every external pull request needs the approval of the owner.** It is a small project, so an answer can take a week or more. A comment after two weeks is welcome.
- Changes in `harness/` and `src/agents/` get a slower review, because koder writes them into other people's repositories.
- A new commit removes the approval, and the branch must be up to date with `main`. The "Update branch" button is fine.
- Pull requests are merged with a merge commit, so your commits stay as you wrote them.

To report a vulnerability, follow [SECURITY.md](SECURITY.md) instead.

## Sign off your commits

koder uses the [Developer Certificate of Origin](DCO.md). With one line in each commit, you certify that you wrote the code or have the right to contribute it. You keep your copyright, and there is nothing else to sign.

```text
Signed-off-by: Your Name <you@example.com>
```

`git commit -s` adds it with the name and address of your Git settings. It must be the same address as the author of the commit. Both become public, so you can use the noreply address that GitHub gives you.

If the `dco` check fails, sign the commits of your branch and update it:

```bash
git fetch https://github.com/Koder-SpA/koder.git main
git rebase --signoff FETCH_HEAD
git push --force-with-lease
```

## Add an agent

An agent is one file in `src/agents/`. It says where each piece goes, in which format, and which official pages prove it. Check the format in the real CLI when you can, because documentation can be ahead of the release. The steps are in [the add-agent-adapter skill](.agents/skills/add-agent-adapter/SKILL.md), which your own agent can follow.

To test an adapter:

1. Run `pnpm vitest run test/integration/agents.test.ts`. It checks every registered agent.
2. Run `pnpm build && node dist/cli.js add path/to/a/project`, and read each file it writes. Run it again: nothing may change.
3. Open that project in the real program. Check that it loads the instructions, the roles, the workflows and the MCP servers.

Say in the pull request which version of the program you used, or that you checked only its documentation.

## Add a framework

A framework is one file in `src/presets/`, plus its conventions in `harness/presets/<id>.md`.

- `detect` must not match projects of other frameworks.
- `generator` runs the official generator without questions and without telemetry or paid services.
- `skills` lists sources, and each one is a repository of the organization of the framework, the language or the tool. If there are none, use `[]`. In a JavaScript framework, end the list with `...NODE_SKILLS`. A source about a tool has `needs`, the npm packages that a project must declare to get it, and belongs in `src/presets/skill-sources.ts`. A source with `company` is of the company that owns the framework: its skills are never installed by default, and the maintainers decide each one. Community skills are not accepted, nor a skill whose own steps run packages of third parties. Never list a skill that you have not installed and read.
- `mcp` takes servers from `src/mcp/catalog.ts`. Only the official ones enter there, with the page that documents them. A preset uses only the ones that need no account and are not experimental. Run `pnpm mcp:ping` after a change, with the network on.
- MCP packages need an exact version, unless the project itself depends on the package. Then npx runs the installed copy.
- `typecheck` must really check the code of a new project. Set `typecheckNeeds` when it needs a file or a package that some projects do not have.
- `ecosystem` says which language it uses, when it is not Node.js. `tasks` changes the commands that the framework replaces, and `requires` lists the programs that its generator needs.

Register it in `src/presets/index.ts` before `generic`, and add a test in `test/integration/new.test.ts`. The test runs the real generator, so run it with the network on, without `KODER_OFFLINE`. In the pull request, link the official page of the generator and of each skill.

## Add a language

A language is one file in `src/ecosystems/`. It says which files declare a project, how to install, test, lint and build it, and which checks `koder doctor` may ask for. List only commands that exist in the project, and ask only for checks that every team in that language would expect. Register it in `src/ecosystems/index.ts`, and add a project to `test/integration/ecosystems.test.ts`.

## Add a doctor rule

Add it to `src/doctor/rules.ts`, implement it in `src/doctor/rules/` and test both a project that breaks it and one that does not. A good rule:

- finds something that makes agents work worse, not a matter of taste;
- tells the reader exactly what to change;
- has no false positives in a healthy project;
- does not repeat what a linter already checks.

Run `pnpm test -u` to update `docs/doctor.md`.

## Change the README

`pnpm readme` writes the parts of `README.md` between `readme:` marks, the images and the 17 translations. A new agent or framework appears by itself, with its name only. To show its logo, follow [the steps for logos](assets/logos/SOURCES.md#add-a-logo).

Edit the rest of `README.md` by hand. Each sentence is a key in `scripts/readme/translations/<language>.json`, so a sentence that changes needs a new translation. `pnpm readme --texts es` prints what is missing in a language, and `pnpm readme:check` fails until nothing is. The translations are automatic, and corrections from people who speak the language are welcome in those files.

The banner plays a real session of koder. `pnpm hero` records it again with the network on, and `pnpm readme` draws it.

## Change the harness

The text in `harness/` is loaded in every session of every project that uses koder, so each line has a cost. Keep it short, general and useful for any team. Do not mention companies, clients, internal tools or local paths. A test checks this.
