# Changelog

Every notable change of koder is in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.2] - 2027-01-01

### Fixed

- On Windows, koder quotes the arguments of the commands that it starts, so one with a space or a symbol such as `&` arrives whole. With Node.js 24, those commands no longer print the deprecation warning `DEP0190`.

### Changed

- Every pull request now also runs the tests on Windows and macOS, with Node.js 22.20.0 and 24. There, koder also creates a React project, adds the harness to an existing one and scores both. The tests that need the generators of other frameworks still run only on Linux. [TROUBLESHOOTING.md](TROUBLESHOOTING.md#windows) says what that covers.

### Security

- koder opens each file of your project once, and checks and reads that same file. Before, another program could replace it between the two steps.
- `koder doctor` ignores an HTML comment in the instructions also when it only appears after removing another one. No score changes, except in a file written to hide text that way.

## [0.1.1] - 2026-12-31

### Added

- GitHub Copilot is the 16th agent with its own format: the four roles in `.github/agents`, path rules in `.github/instructions`, MCP servers in `.mcp.json`, and the workflows and official skills in `.agents/skills`. It reads `AGENTS.md`, so koder writes no `.github/copilot-instructions.md`. `koder doctor` checks those files too.

### Fixed

- In a package of a workspace, `AGENTS.md` now names the package manager of the workspace. It said npm.
- `koder new angular` writes the official rules of Angular in `AGENTS.md` for every agent. With only Claude Code or Gemini CLI they went to a file of that agent, and with others, such as OpenCode, nowhere.
- In a Python project, `AGENTS.md` has the `mypy` command that the project itself uses, and none when koder cannot tell. It said `mypy .`, which can fail where the project passes.
- `koder add --force` also replaces the files that an earlier `--keep` left alone, or that you edited, and saves a backup of each one.
- `AGENTS.md` no longer mentions the workflows, the roles or the MCP servers when no chosen agent gets them, as with only Windsurf.
- `koder skills --agent` installs only for those agents, also when the project has more.
- Ctrl+C while koder writes no longer leaves an empty file or half of the plan, and `koder add` repairs what an interrupted 0.1.0 left.
- Messages name a command that you can run: `npx koder-cli add` when you use npx, and `koder add` when koder is installed.
- `koder doctor | head`, and any other command with a closed output, ends without an error.
- `koder doctor` names every agent that you chose, also the ones without an adapter, such as Windsurf. It said "Agents found: none", and its advice was to run `koder add` again, which changed nothing.
- The Swift harness links to the current documentation of Swift Package Manager.

### Changed

- `koder doctor` gives much less to a project without instructions for agents, or with almost empty ones. Missing instructions subtract 60 points instead of 35, and almost empty ones 45 instead of 25. An empty folder gets 22 instead of 57, and one with only a `package.json` gets 17 instead of 42. The score after `koder add` is the same.
- `koder doctor` also reports almost empty instructions when they are only in the file of one agent, such as `CLAUDE.md`, and missing test and lint commands in a folder without a project or instructions.
- A test now accepts skills only from the organization of the framework, of the company that owns it or of the tool. Every source of 0.1.0 already was, so the skills that koder installs are the same.
- The guides for releases and maintainers describe a package that is already in npm.
- The README and the guides say "Documented" for every agent, instead of "Verified" or "Docs only". It means that the file paths and formats follow the official documentation of the agent. koder does not run the agents, and we have not tested how they behave with these files.

## [0.1.0] - 2026-12-27

The first version. The npm package is `koder-cli`, and the command that it installs is `koder`.

### Added

- `koder new` creates a project with the official generator of its framework, and then adds the harness.
- `koder add` adds the harness to an existing project: `AGENTS.md`, four roles, the workflows `feature` and `hotfix`, path rules, MCP servers and, in frontend projects, `DESIGN.md`. It shows the plan first, never replaces a file of the user without a decision and a backup, and changes nothing when it runs again.
- `koder skills`, or `--pick-skills` in `new` and `add`, chooses other skills from the official source of the framework.
- `koder` without a command opens a menu that suggests what to do in the current folder.
- `koder doctor` scores from 0 to 100 how ready a project is for agents, with 41 rules. It has output in text and JSON, a minimum score for CI and an SVG badge.
- 22 frameworks: Next.js, NestJS, React (Vite), Angular, Nuxt, SvelteKit, Astro, Expo, Django, FastAPI, Go, Laravel, Ruby on Rails, Spring Boot, React Native, Flutter, Ionic (Capacitor), Kotlin Multiplatform, .NET MAUI, Android (Kotlin), iOS (SwiftUI) and Swift Package. All of them except Kotlin Multiplatform and iOS have a generator for `koder new`.
- The real commands of projects in 10 languages, also without a supported framework: JavaScript and TypeScript with Node.js, Python, PHP, Ruby, Java, Kotlin, Go, Dart, Swift and .NET.
- 15 agents with their own formats: Claude Code, Codex, OpenCode, Cursor, Gemini CLI, Pi, Hermes Agent, Antigravity CLI, Kiro, Qwen Code, Zed, Mistral Vibe, Kimi Code, Trae and CodeBuddy. Any other agent of `npx skills` gets `AGENTS.md` and the skills.
- Skills only from the organization of the framework or language. Next.js, NestJS, Angular, SvelteKit, Expo, FastAPI, Laravel, Flutter, Android, Kotlin and .NET publish them.
- Official skills about the tools of a JavaScript project, only when `package.json` declares them: TypeScript, Playwright and Nuxt UI.
- Skills by kind: the selector groups them by publisher, and `--skills-from project,company,dependency` does the same without a terminal. For Next.js, three skills of Vercel, the company that owns it, which are off by default.
- The official MCP servers that need no account: Next.js, Angular, Nuxt, SvelteKit, Astro, Laravel, Flutter, .NET MAUI (Microsoft Learn), Kotlin for Android and Kotlin Multiplatform, and klibs.io for the libraries of Kotlin Multiplatform.
- `koder mcp` shows a catalog of official MCP servers, of services and frameworks, and adds the ones you choose to every agent. `--mcp` does it in `new` and `add`. koder never asks for keys or tokens, and by default it adds nothing new.
- JSON Schemas for `.koder/harness.json` and for `koder doctor --json`.

### Security

- koder has no telemetry and makes no network requests of its own. It runs only the official generators and `npx skills add`, and shows each command first.
- `koder doctor` looks for credentials in the configuration of the agents and never prints them. In a mobile app, it also looks for signing keys, certificates and environment files that Git does not ignore, and reports only their names.

[Unreleased]: https://github.com/Koder-SpA/koder/compare/v0.1.2...main
[0.1.2]: https://github.com/Koder-SpA/koder/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/Koder-SpA/koder/compare/c2b24d156b6bdcc2814e20342c8ffaf9a75d347a...v0.1.1
[0.1.0]: https://github.com/Koder-SpA/koder/commits/c2b24d156b6bdcc2814e20342c8ffaf9a75d347a
