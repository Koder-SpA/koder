#!/usr/bin/env bash
# Applies and checks the protection of the repository on GitHub. Needs gh and jq.
#
#   scripts/protect-repo.sh --dry-run   read the settings and print what would change
#   scripts/protect-repo.sh --check     compare the settings with the expected ones; exit 1 if they differ
#   scripts/protect-repo.sh             apply what differs, and check again
#
# Only the owner runs it. GitHub Free offers these settings only in public repositories, so
# without an option it refuses to run while the repository is private.
set -euo pipefail

usage() { sed -n '2,9s/^# \{0,1\}//p' "$0"; }
die() { echo "error: $*" >&2; exit 2; }

mode=apply
repo=Koder-SpA/koder
while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run) mode=dry-run ;;
    --check) mode=check ;;
    --repo) repo="${2:?--repo needs OWNER/NAME}"; shift ;;
    -h | --help) usage; exit 0 ;;
    *) usage >&2; die "unknown option: $1" ;;
  esac
  shift
done

command -v gh >/dev/null || die "gh is not installed"
command -v jq >/dev/null || die "jq is not installed"

root="$(cd "$(dirname "$0")/.." && pwd)"
api="repos/$repo"
errors="$(mktemp)"
trap 'rm -f "$errors"' EXIT
differences=0

# Reads a path of the API. "null" means that GitHub answered 404, so the setting does not exist.
# Any other error becomes {"unavailable": ...}, which never matches.
read_api() {
  local body
  if body="$(gh api "$1" 2>"$errors")"; then
    if [[ -n "$body" ]]; then printf '%s\n' "$body"; else echo '{}'; fi
  elif grep -q 'HTTP 404' "$errors"; then
    echo null
  else
    jq -n --arg error "$(tail -1 "$errors")" '{unavailable: $error}'
  fi
}

# Runs a jq program on a response, and passes "null" and errors through.
pick() { jq -cS "if . == null or (type == \"object\" and has(\"unavailable\")) then . else ($1) end"; }

# A failed write does not stop the others: the check at the end finds it.
write_api() { # METHOD PATH [BODY]
  if [[ "$mode" != apply ]]; then
    echo "  would run: gh api -X $1 $2${3:+ --input -}"
    if [[ -n "${3:-}" ]]; then jq . <<<"$3" | sed 's/^/    /'; fi
  elif [[ -n "${3:-}" ]]; then
    echo "  gh api -X $1 $2 --input -"
    gh api -X "$1" "$2" --input - <<<"$3" >/dev/null || echo "  FAILED"
  else
    echo "  gh api -X $1 $2"
    gh api -X "$1" "$2" >/dev/null || echo "  FAILED"
  fi
}

# Compares two JSON values. Returns 0 when they are equal, and prints the difference if not.
same() { # LABEL EXPECTED ACTUAL
  local expected actual
  expected="$(jq -cS . <<<"$2")"
  actual="$(jq -cS . <<<"$3")"
  if [[ "$expected" == "$actual" ]]; then
    echo "ok    $1"
    return 0
  fi
  echo "DIFF  $1"
  echo "  expected: $expected"
  echo "  actual:   $actual"
  differences=$((differences + 1))
  return 1
}

# Writing without knowing the current state could create a duplicate, so "apply" skips it.
wants_write() { # CURRENT
  case "$mode" in
    check) return 1 ;;
    dry-run) return 0 ;;
    *) ! jq -e 'type == "object" and has("unavailable")' >/dev/null <<<"$1" ;;
  esac
}

# LABEL, EXPECTED, path to read, jq program that shapes the response like EXPECTED,
# and then METHOD, PATH and BODY of the request that fixes it.
setting() {
  local current
  current="$(read_api "$3" | pick "$4")"
  if ! same "$1" "$2" "$current" && wants_write "$current"; then write_api "$5" "$6" "${7:-}"; fi
}

# Shapes a ruleset of GitHub like ours. GitHub adds parameters with default values, and they are
# not differences. Another rule, another condition or another bypass actor is.
# shellcheck disable=SC2016 # jq expands $expected, not the shell.
ruleset_shape='
  def by_type: sort_by(.type);
  def checks: if .parameters.required_status_checks then .parameters.required_status_checks |= sort_by(.context) else . end;
  ($expected.rules | map({key: .type, value: (.parameters // {} | keys)}) | from_entries) as $known
  | {
      name, target, enforcement,
      conditions: {ref_name: .conditions.ref_name},
      bypass_actors: (.bypass_actors // [] | map({actor_id, actor_type, bypass_mode}) | sort_by(.actor_type, .actor_id)),
      rules: (.rules // [] | map(
        .type as $type
        | {type} + (if ($known[$type] // []) == [] then {} else
            {parameters: (.parameters // {} | with_entries(.key as $key | select($known[$type] | index($key))))} end)
        | checks) | by_type)
    }'

ruleset() { # FILE
  local expected name list ids id current shaped_expected shaped_current
  expected="$(jq -c . "$1")" || die "$1 is not valid JSON"
  name="$(jq -r .name <<<"$expected")"
  list="$(read_api "$api/rulesets?includes_parents=false&per_page=100")"
  current="$list"
  ids=""
  if jq -e 'type == "array"' >/dev/null <<<"$list"; then
    ids="$(jq -r --arg name "$name" '.[] | select(.name == $name) | .id' <<<"$list")"
    if [[ "$(grep -c . <<<"$ids")" -gt 1 ]]; then die "there is more than one ruleset named \"$name\"; delete the extra ones"; fi
    current=null
  fi
  id="$ids"
  if [[ -n "$id" ]]; then current="$(read_api "$api/rulesets/$id")"; fi

  shaped_expected="$(jq -cS --argjson expected "$expected" "$ruleset_shape" <<<"$expected")"
  shaped_current="$current"
  if jq -e 'type == "object" and has("rules")' >/dev/null <<<"$current"; then
    shaped_current="$(jq -cS --argjson expected "$expected" "$ruleset_shape" <<<"$current")"
  fi
  if ! same "ruleset \"$name\"" "$shaped_expected" "$shaped_current" && wants_write "$current"; then
    if [[ -n "$id" ]]; then
      write_api PUT "$api/rulesets/$id" "$expected"
    else
      write_api POST "$api/rulesets" "$expected"
    fi
  fi
}

everything() {
  local expected policies current policy

  echo "Repository"
  expected='{"allow_merge_commit":true,"allow_squash_merge":false,"allow_rebase_merge":false,"delete_branch_on_merge":true,"has_wiki":false,"has_discussions":false}'
  setting "merge commits only, delete merged branches, no wiki, no discussions" "$expected" \
    "$api" "with_entries(select(.key as \$key | $expected | has(\$key)))" PATCH "$api" "$expected"
  # A public repository always allows forks, so there is nothing to write.
  same "forks allowed" true "$(read_api "$api" | pick .allow_forking)" || true

  echo "Rulesets"
  ruleset "$root/.github/rulesets/main.json"
  ruleset "$root/.github/rulesets/tags.json"

  echo "Actions"
  expected='{"approval_policy":"all_external_contributors"}'
  setting "workflows of external contributors wait for approval" "$expected" \
    "$api/actions/permissions/fork-pr-contributor-approval" '{approval_policy}' \
    PUT "$api/actions/permissions/fork-pr-contributor-approval" "$expected"
  expected='{"default_workflow_permissions":"read","can_approve_pull_request_reviews":false}'
  setting "GITHUB_TOKEN is read-only and cannot approve" "$expected" \
    "$api/actions/permissions/workflow" '{default_workflow_permissions, can_approve_pull_request_reviews}' \
    PUT "$api/actions/permissions/workflow" "$expected"
  # GitHub never gives secrets to pull requests of forks. This project needs none at all.
  same "no secrets in Actions (delete them by hand)" 0 "$(read_api "$api/actions/secrets" | pick .total_count)" || true

  echo "Security"
  expected='{"security_and_analysis":{"secret_scanning":{"status":"enabled"},"secret_scanning_push_protection":{"status":"enabled"}}}'
  setting "secret scanning and push protection" "$expected" "$api" \
    '{security_and_analysis: (.security_and_analysis // {} | {secret_scanning, secret_scanning_push_protection})}' \
    PATCH "$api" "$expected"
  setting "Dependabot alerts" '{}' "$api/vulnerability-alerts" '{}' PUT "$api/vulnerability-alerts"
  setting "Dependabot security updates" '{"enabled":true,"paused":false}' \
    "$api/automated-security-fixes" '{enabled, paused}' PUT "$api/automated-security-fixes"
  setting "private vulnerability reporting" '{"enabled":true}' \
    "$api/private-vulnerability-reporting" '{enabled}' PUT "$api/private-vulnerability-reporting"
  # GitHub rejects the results of codeql.yml while its default setup is on.
  setting "code scanning uses codeql.yml, not the default setup" '{"state":"not-configured"}' \
    "$api/code-scanning/default-setup" '{state}' PATCH "$api/code-scanning/default-setup" '{"state":"not-configured"}'

  echo "Environment npm"
  expected="$(jq -n --argjson id "$owner_id" '{wait_timer: 0, prevent_self_review: false, reviewers: [{type: "User", id: $id}],
    deployment_branch_policy: {protected_branches: false, custom_branch_policies: true}}')"
  # shellcheck disable=SC2016 # These are variables of jq.
  setting "publishing waits for the owner" "$expected" "$api/environments/npm" \
    '(.protection_rules // []) as $rules | ($rules | map(select(.type == "required_reviewers")) | first // {}) as $review
     | {wait_timer: ($rules | map(select(.type == "wait_timer") | .wait_timer) | first // 0),
        prevent_self_review: ($review.prevent_self_review // false),
        reviewers: ($review.reviewers // [] | map({type, id: .reviewer.id})),
        deployment_branch_policy}' \
    PUT "$api/environments/npm" "$expected"
  policies="$(read_api "$api/environments/npm/deployment-branch-policies")"
  current="$(pick '.branch_policies | map({name, type})' <<<"$policies")"
  if ! same "only tags v* can publish" '[{"name":"v*","type":"tag"}]' "$current" && wants_write "$current"; then
    for policy in $(jq -r '.branch_policies[]? | select(.name != "v*" or .type != "tag") | .id' <<<"$policies"); do
      write_api DELETE "$api/environments/npm/deployment-branch-policies/$policy"
    done
    if ! jq -e '.branch_policies[]? | select(.name == "v*" and .type == "tag")' >/dev/null <<<"$policies"; then
      write_api POST "$api/environments/npm/deployment-branch-policies" '{"name":"v*","type":"tag"}'
    fi
  fi
}

owner="$(sed -n 's/^\* @\([A-Za-z0-9-]*\)$/\1/p' "$root/.github/CODEOWNERS")"
[[ -n "$owner" ]] || die ".github/CODEOWNERS has no line \"* @owner\""
owner_id="$(gh api "users/$owner" | jq -e .id)" || die "cannot read the account of the owner"
info="$(gh api "$api")" || die "cannot read $repo"
private="$(jq -r .private <<<"$info")"
[[ "$private" == true || "$private" == false ]] || die "cannot tell if $repo is public"

echo "$repo ($([[ "$private" == true ]] && echo private || echo public)), mode: $mode"
if [[ "$private" == true ]]; then
  [[ "$mode" != apply ]] || die "$repo is private, and GitHub Free cannot protect it. Use --dry-run or --check"
  echo "The repository is private, so GitHub cannot show or apply some of these settings yet."
fi
if [[ "$mode" == apply && "$(jq -r .permissions.admin <<<"$info")" != true ]]; then
  die "the active account of gh is not an administrator of $repo"
fi

if [[ "$mode" == dry-run ]]; then
  for file in "$root"/.github/rulesets/*.json; do
    echo "--- ${file#"$root"/}"
    jq . "$file"
  done
fi

everything

if [[ "$mode" == apply && "$differences" -gt 0 ]]; then
  echo
  echo "Checking the result"
  mode=check
  differences=0
  everything
fi

echo
if [[ "$differences" -eq 0 ]]; then
  echo "Everything matches."
elif [[ "$mode" == dry-run ]]; then
  echo "$differences settings differ. Nothing was changed."
else
  echo "$differences settings differ."
  exit 1
fi
