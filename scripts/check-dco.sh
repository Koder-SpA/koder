#!/usr/bin/env bash
# Checks that each commit of a pull request has a Signed-off-by line of its author.
#   TRUSTED_BRANCH=false scripts/check-dco.sh BASE HEAD
#
# TRUSTED_BRANCH is "true" only when the branch lives in this repository. The author of a commit
# is free text that anyone can forge, so the list of exempt authors counts only in that case.
set -euo pipefail

base="${1:?Usage: check-dco.sh BASE HEAD}"
head="${2:?Usage: check-dco.sh BASE HEAD}"
trusted="${TRUSTED_BRANCH:-false}"
exempt_file="${DCO_EXEMPT_FILE:-$(dirname "$0")/../.github/dco-exempt-authors.txt}"

lower() { tr '[:upper:]' '[:lower:]'; }

is_exempt() {
  [[ "$trusted" == true && -f "$exempt_file" ]] || return 1
  # tr removes spaces so that a CRLF file still matches. grep -F and -x: the whole line, no patterns.
  local list
  list="$(grep -v '^#' "$exempt_file" | tr -d '[:blank:]\r' | lower)"
  grep -Fxq -- "$1" <<<"$list"
}

# The "Update branch" button creates merges that nobody can sign. They are fine while they add
# nothing of their own, which is when Git gets the same result by itself.
is_clean_merge() {
  [[ "$(git rev-list --no-walk --count --min-parents=2 --max-parents=2 "$1")" == 1 ]] || return 1
  local changes
  changes="$(git show --remerge-diff --format= "$1")" || return 1
  [[ -z "$changes" ]]
}

is_signed() {
  local lines
  lines="$(git log -1 --format='%(trailers:key=Signed-off-by,valueonly)' "$1" | lower)"
  grep -Fq -- "<$2>" <<<"$lines"
}

commits="$(git rev-list --reverse "$base..$head")"
failed=0
total=0
for commit in $commits; do
  total=$((total + 1))
  email="$(git log -1 --format=%ae "$commit" | lower)"
  short="$(git rev-parse --short "$commit")"
  if [[ -n "$email" ]] && is_signed "$commit" "$email"; then
    echo "ok       $short signed off"
  elif is_exempt "$email"; then
    echo "ok       $short exempt author"
  elif is_clean_merge "$commit"; then
    echo "ok       $short merge without changes of its own"
  else
    echo "MISSING  $short has no Signed-off-by line with the address of its author"
    failed=$((failed + 1))
  fi
done

if [[ "$failed" -gt 0 ]]; then
  cat >&2 <<EOF

$failed of $total commits are not signed off.

By signing off, you certify that you have the right to contribute the code. Read DCO.md.
The line must have the same address as the author of the commit:

    Signed-off-by: Your Name <you@example.com>

Git adds it for you with -s:

    git commit -s                                  a new commit
    git commit --amend -s --no-edit                only the last commit
    git rebase --signoff origin/main               every commit of your branch

Then update your pull request with: git push --force-with-lease
EOF
  exit 1
fi
echo "$total commits checked. All of them are fine."
