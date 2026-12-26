<div align="center">

# koder

**Create, equip and audit projects so coding agents can work in them.**

One command gives Claude Code, Codex, OpenCode, Cursor, Gemini CLI, Pi and Hermes the same instructions, roles and workflows, each in its own format.

</div>

```bash
npx koder doctor
```

```text
  koder doctor  my-app

  65/100  █████████████░░░░░░░  Needs work
  Agents found: none. Framework: nextjs.

  ▲ project  skills/none
    No skills are installed.
    Fix: Run "npx skills add vercel/next.js", the official skills of Next.js.

  ▲ project  workflow/none
    There are no subagents, commands or workflows, so each person prompts in their own way.
    Fix: Run "npx koder add" to install a feature and a hotfix workflow.

  ▲ package.json  scripts/no-test
    There is no "test" script, so an agent cannot prove that a change works.
    Fix: Add a test runner such as Vitest and a "test" script that runs once and exits.

  ...
```

That is a Next.js app straight from `create-next-app`. After `npx koder add`, it scores 94.

## Why

Agents do better work when a project tells them how it is built, how to check a change and what not to touch. Every agent expects that in different files, and those files break silently: a `CLAUDE.md` that never imports `AGENTS.md`, a subagent that is skipped because of one unquoted colon, an API key pasted into an MCP config.

koder writes those files for you and tells you when they stop working.

## In 30 seconds

```bash
# Open a menu that looks at the current folder and suggests what to do
npx koder

# Start a project with the official generator, plus the harness
npx koder new nextjs my-app --agent claude-code,codex

# Or add the harness to a project you already have
npx koder add --dry-run   # see the plan
npx koder add

# Optional: choose the official skills yourself, instead of the recommended ones
npx koder skills

# Score any project, with or without the harness
npx koder doctor
```

### Requirements

koder is a Node.js program, so `npx koder` needs Node 20.12 or newer on your computer, **even when the project is not JavaScript**. The project itself gets no Node.js files or dependencies.

`koder new` also needs the tools of the framework that you choose. The Next.js and NestJS generators may ask for a newer version of Node. For other languages, koder runs the version command of the generator before it starts. If it is missing, koder tells you where to get it and stops. It never installs a language for you.

## What you get

- **`AGENTS.md`** with the real commands of your project, its conventions, its limits and how to treat untrusted content. Agents that do not read it by default are configured to load it.
- **Four roles**: `leader`, `spec-author`, `implementer` and `reviewer`. In Claude Code, OpenCode, Gemini CLI, Pi, Qwen Code, Kimi Code and CodeBuddy, only `implementer` can edit files.
- **Two workflows**: `feature` and `hotfix`, as slash commands or skills.
- **Official skills** for your framework, when its authors publish them, installed with [`npx skills`](https://github.com/vercel-labs/skills).
- **MCP servers**: Context7 for documentation, and the official server of your framework when it has a public one.
- **`DESIGN.md`**, a template for your design decisions, in frontend projects.

There is no CI, no lock-in and no runtime dependency. They are plain files in your repository, and you can edit all of them.

## Supported agents

| Agent | Id | Instructions | Roles | Workflows | MCP | Skills | Verified |
|---|---|:-:|:-:|:-:|:-:|:-:|---|
| Claude Code | `claude-code` | ✓ | ✓ | `/feature` | ✓ | ✓ | real CLI |
| Codex | `codex` | ✓ | ✓ | `$feature` | ✓ | ✓ | real CLI |
| OpenCode | `opencode` | ✓ | ✓ | `/feature` | ✓ | ✓ | real CLI |
| Cursor | `cursor` | ✓ | ✓ | `/feature` | ✓ | ✓ | docs only |
| Gemini CLI | `gemini-cli` | ✓ | ✓ | `/feature` | ✓ | ✓ | real CLI |
| Pi | `pi` | ✓ | with an extension | `/feature` | ✓ | ✓ | real CLI |
| Hermes Agent | `hermes-agent` | ✓ | | `/feature` | by hand | ✓ | docs only |
| Antigravity CLI | `antigravity-cli` | ✓ | ✓ | `/feature` | ✓ | ✓ | docs only |
| Kiro | `kiro-cli` | ✓ | ✓ | `/feature` | ✓ | ✓ | docs only |
| Qwen Code | `qwen-code` | ✓ | ✓ | `/feature` | ✓ | ✓ | real CLI |
| Zed | `zed` | ✓ | | `/feature` | ✓ | ✓ | docs only |
| Continue | `continue` | ✓ | | by name | in the editor | ✓ | real CLI |
| Mistral Vibe | `mistral-vibe` | ✓ | ✓ | `/feature` | ✓ | ✓ | real CLI |
| Kimi Code | `kimi-code-cli` | ✓ | ✓ | `/skill:feature` | ✓ | ✓ | real CLI |
| Trae | `trae` | ✓ | ✓ | `/feature` | ✓ | ✓ | docs only |
| CodeBuddy | `codebuddy` | ✓ | ✓ | `/feature` | ✓ | ✓ | real CLI |
| Any other agent of `npx skills` | its id | `AGENTS.md` | | | | ✓ | |

"Real CLI" means that we opened a generated project with the real program. "Docs only" means that we checked the official documentation but have not run it.

Pi has no subagents of its own, so its roles need the official subagent extension. Hermes keeps MCP servers in your home folder, which koder never touches. Trae needs three switches in its settings, which koder lists after `koder add`. Zed and Continue have no project files for subagents. Continue is no longer maintained, and its CLI drops the text after `/feature`, so ask for the skill by name.

## Supported frameworks

| Framework | `koder new` | `koder add` | `koder doctor` | Verified |
|---|:-:|:-:|:-:|---|
| Next.js | ✓ | ✓ | ✓ | real generator |
| NestJS | ✓ | ✓ | ✓ | real generator |
| React (Vite) | ✓ | ✓ | ✓ | real generator |
| Angular | ✓ | ✓ | ✓ | real generator |
| Nuxt | ✓ | ✓ | ✓ | real generator |
| SvelteKit | ✓ | ✓ | ✓ | real generator |
| Astro | ✓ | ✓ | ✓ | real generator |
| Expo (React Native) | ✓ | ✓ | ✓ | real generator |
| Django | ✓ | ✓ | ✓ | real generator |
| FastAPI | ✓ | ✓ | ✓ | real generator |
| Go | ✓ | ✓ | ✓ | real generator |
| Laravel | ✓ | ✓ | ✓ | real generator |
| Ruby on Rails | ✓ | ✓ | ✓ | real generator |
| Spring Boot | ✓ | ✓ | ✓ | real generator |
| Anything else | | general harness | general rules | tests |

"Real generator" means that a test creates a project with the official tool. "Docs only" means that we checked the official documentation but have not run it.

Without a supported framework, koder still finds the real commands of Node.js, Python, PHP, Ruby, Java and Go projects, and `koder doctor` never asks them for a `package.json`.

A framework is [one file](src/presets), so contributions are welcome.

## Your files stay yours

- koder shows the plan before it writes, and a second run changes nothing.
- In files that you own, it adds a block between `koder:begin` and `koder:end`, or the missing keys. Your text and your values stay as they are.
- If a file already exists with other content, it asks. Without a terminal it stops, unless you choose `--keep` or `--force`. Replaced files are saved in `.koder/backup`.
- If your `.gitignore` hides part of the harness, koder warns you and leaves the file as it is. The one of Laravel ignores `/.codex` and `/.cursor/`.
- It has no telemetry. `add` and `new` run only the official generator and `npx skills add`, and they print each command first. Those tools have their own policies. koder turns off the telemetry of `npx skills`, which also turns off its security audit request.

## koder doctor

The score measures how ready a project is **for agents**. It does not judge your code. For that, use your linter and [React Doctor](https://github.com/millionco/react-doctor), which `koder doctor --code-health` runs if you have them installed.

```bash
npx koder doctor --json              # full report
npx koder doctor --score             # only the number
npx koder doctor --min-score 80      # fails below 80, for CI
npx koder doctor --badge badge.svg   # a badge for your README
```

Everything runs on your computer, and credentials are never printed. See [every rule and its weight](docs/doctor.md).

## Contributing

New agents, frameworks and rules are the best way to help. Start with [CONTRIBUTING.md](CONTRIBUTING.md), and see [docs/decisions.md](docs/decisions.md) for the reasons behind the design.

## License

[MIT](LICENSE), by Koder SpA.
