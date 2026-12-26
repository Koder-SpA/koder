#!/usr/bin/env bash
# Fails unless the tag matches the version in package.json and points to a commit of main.
#   scripts/check-release.sh v1.2.3
set -euo pipefail

tag="${1:?Usage: check-release.sh TAG}"
main_ref="${MAIN_REF:-origin/main}"
version="$(jq -r .version package.json)"

if [[ "$tag" != "v$version" ]]; then
  echo "The tag is $tag, but package.json has the version $version. The tag must be v$version." >&2
  exit 1
fi
if ! git merge-base --is-ancestor HEAD "$main_ref"; then
  echo "The commit of $tag is not in main. Merge it first, and then create the tag on main." >&2
  exit 1
fi
echo "$tag matches package.json and is in main."
