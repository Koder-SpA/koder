#!/usr/bin/env bash
# Makes the repository public and protects it in the same step. Needs gh, git and jq.
#
#   scripts/launch.sh --dry-run   check the requirements and print each command
#   scripts/launch.sh             the same, ask for a written confirmation, and do it
#
# Only the owner decides when to run it. You can stop it and run it again at any moment:
# it skips what is already done.
set -euo pipefail

usage() { sed -n '2,8s/^# \{0,1\}//p' "$0"; }

dry_run=false
repo=Koder-SpA/koder
while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run) dry_run=true ;;
    --repo) repo="${2:?--repo needs OWNER/NAME}"; shift ;;
    -h | --help) usage; exit 0 ;;
    *) usage >&2; echo "error: unknown option: $1" >&2; exit 2 ;;
  esac
  shift
done

for tool in gh git jq; do
  command -v "$tool" >/dev/null || { echo "error: $tool is not installed" >&2; exit 2; }
done
cd "$(dirname "$0")/.."

problems=0
stage=before
work="$(mktemp -d)"

finish() {
  local code=$?
  rm -rf "$work"
  if [[ "$stage" == public ]]; then
    echo
    echo "WARNING: $repo may already be public, and its protection is NOT complete."
    echo "Run scripts/launch.sh again now. It continues where it stopped."
    echo "To go back: gh repo edit $repo --visibility private --accept-visibility-change-consequences"
  fi
  exit "$code"
}
trap finish EXIT
trap 'exit 130' INT TERM

ok() { echo "ok    $1"; }
bad() { echo "FAIL  $1"; problems=$((problems + 1)); }
note() { echo "note  $1"; }
run() {
  echo "+ $*"
  if [[ "$dry_run" == false ]]; then "$@"; fi
}

echo "1. Requirements"
info="$(gh api "repos/$repo")" || { echo "error: cannot read $repo" >&2; exit 2; }
private="$(jq -r .private <<<"$info")"
if [[ "$(jq -r .permissions.admin <<<"$info")" == true ]]; then ok "gh uses an administrator account"; else bad "the active account of gh is not an administrator"; fi

git fetch --quiet origin main
head="$(git rev-parse HEAD)"
if [[ "$(git branch --show-current)" == main ]]; then ok "on main"; else bad "you are not on main"; fi
if [[ -z "$(git status --porcelain)" ]]; then ok "no local changes"; else bad "there are local changes"; fi
if [[ "$head" == "$(git rev-parse origin/main)" ]]; then ok "same commit as origin/main"; else bad "main is not the same commit as origin/main"; fi

checks="$(gh api "repos/$repo/commits/$head/check-runs?check_name=check" 2>/dev/null || echo '{}')"
if jq -e '[.check_runs[]? | select(.app.slug == "github-actions")] | sort_by(.started_at) | last | .conclusion == "success"' >/dev/null <<<"$checks"; then
  ok "CI is green on $head"
else
  bad "CI is not green on $head"
fi

for file in SECURITY.md LICENSE .github/CODEOWNERS .github/rulesets/main.json .github/rulesets/tags.json; do
  if git cat-file -e "HEAD:$file" 2>/dev/null; then ok "$file is present"; else bad "$file is missing"; fi
done
version="$(jq -r '.version // ""' package.json)"
if [[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.-]+)?$ ]]; then ok "version $version in package.json"; else bad "package.json has no valid version"; fi

# Every branch and every pull request becomes public, not only main.
if git clone --quiet --mirror "$(git remote get-url origin)" "$work/mirror.git"; then
  tokens='-----BEGIN ([A-Z]+ )?PRIVATE KEY-----|(gh[pousr]_|npm_)[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{40}|sk-[A-Za-z0-9_-]{32}|(AKIA|ASIA)[A-Z0-9]{16}|AIza[A-Za-z0-9_-]{35}|xox[abeoprs]-[A-Za-z0-9-]{20}|[sr]k_live_[A-Za-z0-9]{20}'
  # Only the commits are printed, never the value. -m also looks inside merges.
  found="$(
    {
      git -C "$work/mirror.git" log --all -m --text --format=%h -G"$tokens"
      git -C "$work/mirror.git" log --all --format=%h --extended-regexp --grep="$tokens"
    } | sort -u | tr '\n' ' '
  )"
  if [[ -z "$found" ]]; then ok "no known credential formats in the history of any branch or pull request"; else bad "possible credentials in these commits: $found"; fi
  # Only the number is printed: the output of this script can end up in a log.
  personal="$(git -C "$work/mirror.git" log --all --format='%H %ae%n%H %ce' | grep -viE '@users\.noreply\.github\.com$|^[0-9a-f]+ noreply@github\.com$' | cut -d' ' -f1 | sort -u | grep -c . || true)"
  if [[ "$personal" == 0 ]]; then ok "no personal addresses in the commits of any branch or pull request"; else bad "$personal commits have a personal address. See \"Personal addresses in the history\" in docs/maintainers.md"; fi
else
  bad "cannot clone the history to search it"
fi
note "issues, pull requests, comments and Actions logs also become public"

if [[ "$problems" -gt 0 ]]; then
  echo
  echo "$problems requirements are not met."
  # Once the repository is public, protecting it matters more than any requirement.
  if [[ "$dry_run" == false && "$private" == true ]]; then exit 1; fi
fi

echo
echo "2. Make $repo public"
if [[ "$private" == false ]]; then
  echo "Already public. Continuing with the protection."
elif [[ "$dry_run" == false ]]; then
  phrase="make $repo public"
  echo "Anyone can copy the repository from the first second, and that cannot be undone."
  printf 'Type "%s" to continue: ' "$phrase"
  read -r answer || answer=""
  if [[ "$answer" != "$phrase" ]]; then
    echo "Nothing was changed."
    exit 1
  fi
fi
if [[ "$dry_run" == false ]]; then stage=public; fi
if [[ "$private" == true ]]; then
  run gh repo edit "$repo" --visibility public --accept-visibility-change-consequences
fi

echo
echo "3. Protect it, turn on Discussions, and create the environment npm with its reviewer"
if [[ "$dry_run" == true ]]; then
  echo "+ scripts/protect-repo.sh --repo $repo"
  bash scripts/protect-repo.sh --dry-run --repo "$repo"
else
  # GitHub can need some seconds to offer the settings of a public repository.
  for attempt in 1 2 3 4 5 6; do
    if gh api "repos/$repo/rulesets" >/dev/null 2>&1; then break; fi
    echo "Waiting for GitHub, attempt $attempt of 6"
    sleep "${LAUNCH_WAIT_SECONDS:-10}"
  done
  run bash scripts/protect-repo.sh --repo "$repo"
fi

echo
echo "4. Final check"
run bash scripts/protect-repo.sh --check --repo "$repo"
stage=finished
run gh workflow run codeql.yml --repo "$repo" --ref main || note "start the CodeQL workflow by hand"

echo
echo "Summary"
if [[ "$dry_run" == true ]]; then
  echo "This was a dry run. Nothing was changed. Requirements not met: $problems."
  if [[ "$problems" -gt 0 ]]; then exit 1; fi
else
  echo "$repo is public and protected: https://github.com/$repo"
  echo "Now follow \"Check after the launch\" in docs/maintainers.md, and docs/releasing.md for npm."
fi
