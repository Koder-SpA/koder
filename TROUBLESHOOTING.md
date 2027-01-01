# Troubleshooting

Each title is part of a real message. If yours is not here, [open an issue](https://github.com/Koder-SpA/koder/issues) with the command and its output.

## Node.js

### `or newer is required, and this is`

Your Node.js is older than 22.20. koder needs it, and so does `npx skills`, even when the project is not JavaScript. Check it with `node --version`, and install a newer one from [nodejs.org](https://nodejs.org) or with your version manager.

### `does not provide an export named 'styleText'`

Your Node.js is older than 20.12, too old even to show the message above. The solution is the same.

### `EBADDEVENGINES`

The project accepts only one package manager, in `devEngines` of its `package.json`, and npm refuses to run there, even as `npx`. Use the package manager of the project, for example `pnpm dlx koder-cli doctor`.

## Creating a project

### `projects need programs that koder cannot find on this computer`

The generator of the framework needs a language or a tool that is missing, or that does not start. The message names each one, its official page and the command that checks it. koder never installs a language. Install it, open a new terminal so that the `PATH` is read again, and repeat the command. Nothing was written.

### `generator failed (exit code`

The official generator stopped, and its own error is just above. koder did not add anything, but the generator can leave a folder with part of the project. Look at it and remove it before you try again, or koder will say that it `already exists and is not empty`.

## Installing skills

### `Installing the skills failed:`

`npx skills` could not download the skills of the sources that the message names. The ones of the other sources are installed. The usual reason is the network: it needs the npm registry and GitHub. If the output says `ECONNREFUSED`, `ENOTFOUND` or something about a proxy, check the connection and the proxy of npm with `npm config get proxy`.

The rest of the harness is written, so nothing is lost. Run `koder add` again to retry only what is missing, or `koder add --no-skills` to leave the skills out.

## Files that already exist

### `These files already exist with other content`

You have files with the names that koder uses, and there is no terminal to ask you about each one. Nothing was changed. See the plan with `koder add --dry-run`, and then choose:

- `koder add --keep` leaves your files as they are, and does not ask about them again until koder has a new version of them.
- `koder add --force` replaces them, and saves your version first. It also replaces the ones that you kept or edited before.

The choice applies to every file in conflict. To decide one by one, run `koder add` in a terminal without `--yes`.

### `Use --keep or --force, not both.`

They are opposite decisions. Pass only one.

### `Backup saved in`

`--force` saves each replaced file in `.koder/backup`, with the same path and a short hash at the end. To restore one, copy it back:

```bash
cp .koder/backup/.claude/agents/reviewer.md.0123456789abcdef .claude/agents/reviewer.md
```

Git ignores that folder, so the copies exist only on your computer. You can delete it when you no longer need them.

### `has broken koder markers`

koder writes its part of `AGENTS.md`, `CLAUDE.md` and `.gitignore` between a `koder:begin` and a `koder:end` line. One of them is missing or repeated, often after a merge. Keep one pair, or remove both lines and run `koder add` again.

### `is not a valid JSON object`

koder adds keys to your settings and cannot do it in a file with a syntax error. The message names the file. Fix it and run the command again. For TOML, the message is `is not valid TOML`.

### `.koder/harness.json is not valid JSON`

The record of koder is broken, usually by a merge conflict. Restore it with `git checkout -- .koder/harness.json`. If you delete it, koder forgets which files it wrote, and asks about the ones that differ.

### `This harness was written by a newer version of koder`

Someone in the team used a newer version. Run `npx koder-cli@latest`.

### `points outside the project, so koder will not write to it`

A folder such as `.claude` is a symlink to a place outside the project. koder does not write there. Replace the link with a real folder, or leave that agent out.

## Git ignores the harness

### `makes Git ignore`

A line of your `.gitignore` hides harness files, so they work on your computer and never reach the team. New Laravel projects, for example, ignore `/.codex` and `/.cursor/`. The message shows the line and the folders. Remove the line if the team should share those files. koder does not change it, because it can be on purpose.

`git check-ignore -v .codex/config.toml` shows which line ignores a file.

## Scripts and CI

### `There is no terminal to ask questions in`

In CI or in a script, koder cannot ask. Pass `--yes` to accept the plan, or `--dry-run` to see it. `koder new` also needs the framework and the name: `koder new nextjs my-app --yes`.

### `below the minimum of`

`koder doctor --min-score` found a lower score, and exits with code 1. Run `koder doctor` without options to see each finding and how to fix it.

## Windows

CI tests koder on Linux, macOS and Windows. On Windows and macOS, with Node.js 22.20.0 and 24, it runs the tests that need no generator, and then the published files: `koder new react`, `koder add` and `koder doctor`. **The generators of the other frameworks are tested only on Linux.** On Windows:

- It starts `npx` and the generators through the Windows shell. If a program works in your terminal and koder cannot find it, open a new terminal and try again.
- It keeps the line endings of the files that you already have, and ignores the difference between CRLF and LF when it compares them.

If something fails, [WSL](https://learn.microsoft.com/windows/wsl/) gives you the Linux environment, where we test the most. Please open an issue too.
