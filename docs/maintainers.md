# Guide for maintainers

## Who can do what

| Action | Who |
|---|---|
| Open an issue or a pull request | Anyone |
| Run the checks of an external pull request | After a maintainer approves them |
| Merge | The owner, or an agent that works with the account of the owner |
| Create a tag `v*` | An administrator of the repository |
| Publish to npm | The workflow, after the owner approves it. See [releasing.md](releasing.md) |

The rules are in [.github/rulesets](../.github/rulesets), and `scripts/protect-repo.sh` applies them.

## Merge our own pull requests

Nobody can approve their own pull request, so administrators may skip the rules in a pull request. They cannot push directly to `main`, or delete it.

```bash
gh pr checks NUMBER --watch && gh pr merge NUMBER --merge --admin
```

`--admin` skips every rule, **also a red check**. The first command is what protects you, so do not leave it out. Never use `--admin` for an external pull request: approve it, and merge it normally.

## Review an external pull request

Read the diff before you approve its workflows. Approving them runs the code of a stranger, although without secrets and with a read-only token. Then look for these things:

- **`harness/`** is text that agents obey in the repositories of other people. Read each line as an instruction to a program with a terminal. Refuse anything that downloads, runs or sends something, that relaxes a limit, or that points to a new website. Look for hidden characters:

  ```bash
  gh pr diff NUMBER | LC_ALL=C grep -nE '^\+.*[^ -~[:cntrl:]]'
  ```

- **`src/agents/`**: permissions of each role, MCP servers and hooks. Compare the format with the official page that the adapter links.
- **`src/presets/` and `src/ecosystems/`**: commands, package names letter by letter, exact versions, and skills only from the official organization.
- **`src/lib/exec.ts` and `src/harness/`**: arguments go in a list and never through a shell with text of the user. Paths cannot leave the project.
- **`package.json` and `pnpm-lock.yaml`**: each new dependency needs a reason. Look for install scripts, and for lockfile entries that `package.json` does not explain.
- **`.github/` and `scripts/`**: an external pull request rarely needs them. The workflows of a pull request run as the pull request wrote them, so a change here can turn off the `dco` check itself. Every action keeps its full commit SHA, and that SHA must belong to the repository of the action, not to a fork.
- **Tests**: a test that was removed or weakened needs an explanation.

Check the last commit, not only the first ones. A new commit removes your approval.

## The DCO check

Each external commit needs a `Signed-off-by` line. The authors in [dco-exempt-authors.txt](../.github/dco-exempt-authors.txt) do not, but only in branches of this repository. Anyone can write any author in a commit, but only people with write access can push a branch here. To exempt another agent, add its noreply address there.

## Check the protection

```bash
scripts/protect-repo.sh --check     # compares GitHub with this repository, exit code 1 if they differ
scripts/protect-repo.sh --dry-run   # also prints what it would change
scripts/protect-repo.sh             # applies the differences
```

Run `--check` once a month, and after anyone touches the settings. Change the rules in a pull request and then apply them, not in the website. If you rename a job that the rules require, change `.github/rulesets/main.json` in the same pull request. A test compares them.

Code scanning runs from `codeql.yml`. Leave the "default setup" of GitHub off, because it rejects the results of a workflow.

## Launch

`scripts/launch.sh --dry-run` checks the requirements and prints the commands. Run it from a clean `main`. Without the option, it asks for a written confirmation, makes the repository public, protects it and turns on Discussions. If it stops halfway, run it again.

The README and the form for new issues link to [Discussions](https://github.com/Koder-SpA/koder/discussions). Those links fail until the launch, and that is expected.

### Before the launch: remove personal addresses from the history

GitHub writes the main address of your account in each merge that it creates, unless that address is private. `launch.sh` refuses to continue while a commit has one. Pushing a rewritten `main` is **not enough**: GitHub keeps the old commits in `refs/pull/*`, which nobody can change, and they become public with the repository. So the clean history goes to a new repository, and the old one stays private.

1. In [your email settings](https://github.com/settings/emails), turn on "Keep my email addresses private" and "Block command line pushes that expose my email". Without this, the next merge adds the address again.
2. Merge or close every pull request, and stop the agents that work in the repository.
3. Rewrite a copy. It needs [uv](https://docs.astral.sh/uv/). The file `mailmap` contains the address, so never commit it:

   ```bash
   cd "$(mktemp -d)"
   gh repo clone Koder-SpA/koder old.git -- --bare --single-branch --branch main --no-tags
   cp -R old.git new.git
   noreply="$(gh api user --jq '"\(.id)+\(.login)@users.noreply.github.com"')"
   git -C old.git log main --format='%an <%ae>%n%cn <%ce>' | grep -v noreply | sort -u |
     sed -E "s/^(.*) (<[^>]*>)$/\1 <$noreply> \2/" > mailmap
   (cd new.git && uvx git-filter-repo@2.47.0 --force --mailmap ../mailmap --preserve-commit-hashes)
   ```

4. Check it. The first command prints the same line twice, because files, names, dates and messages did not change. The second one prints 0:

   ```bash
   for repo in old new; do git -C $repo.git log --topo-order --format='%T %an %aI %cn %cI %B' main | git hash-object --stdin; done
   git -C new.git log --all --format='%ae%n%ce' | grep -vc noreply
   ```

5. Put it in a new repository with the same name:

   ```bash
   gh repo rename koder-archive --repo Koder-SpA/koder --yes
   gh repo create Koder-SpA/koder --private --description "Create, equip and audit projects so coding agents can work in them."
   git -C new.git push https://github.com/Koder-SpA/koder.git main
   ```

6. Delete every old clone and worktree, and clone again. A push from an old one brings the address back. Wait until CI is green, and launch.

The commits get new hashes, and the merges lose the "Verified" mark of GitHub. Issues and pull requests stay in `koder-archive`, which must never become public, and their numbers start again.

### Check after the launch

GitHub Free does not offer these features in a private repository, so they can only be tested now:

1. `scripts/protect-repo.sh --check` ends with "Everything matches".
2. The CodeQL run that the launch started is green, and its results appear in the Security tab.
3. `git push origin main` with an empty commit is rejected, also for an administrator. Undo it with `git reset --hard origin/main`.
4. In a test pull request of our own, `gh pr merge --merge` is blocked, and with `--admin` it works. The branch is deleted by itself.
5. From another account, a pull request from a fork waits for approval to run its workflows. After that, `dco` fails without `Signed-off-by` and passes with it. That account cannot merge.
6. From another account, "Report a vulnerability" appears in the Security tab, and "New issue" shows the templates.
7. Dependabot alerts are on, and its first pull requests pass `check` and `dco`.
8. The badges of stars, forks and contributors in the README show numbers. The ones of npm need the first release. Then turn on the star history in `scripts/readme/blocks.ts`.
9. The "Community" card of the README opens Discussions, and another account can start one.
10. In the first release, the job `publish` waits for the owner, and npm shows the provenance.
