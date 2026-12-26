#!/usr/bin/env bash
# Runs a fixed version of gitleaks, downloaded from its official release and checked first.
#   scripts/gitleaks.sh             scans the whole history of this repository
#   scripts/gitleaks.sh dir PATH    any other gitleaks command
# gitleaks-action is not used because it needs a license in organizations. The program is MIT.
set -euo pipefail

version=8.30.1
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# From gitleaks_8.30.1_checksums.txt in the release.
case "$(uname -s)-$(uname -m)" in
  Linux-x86_64) platform=linux_x64 sha256=551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb ;;
  Linux-aarch64) platform=linux_arm64 sha256=e4a487ee7ccd7d3a7f7ec08657610aa3606637dab924210b3aee62570fb4b080 ;;
  Darwin-arm64) platform=darwin_arm64 sha256=b40ab0ae55c505963e365f271a8d3846efbc170aa17f2607f13df610a9aeb6a5 ;;
  Darwin-x86_64) platform=darwin_x64 sha256=dfe101a4db2255fc85120ac7f3d25e4342c3c20cf749f2c20a18081af1952709 ;;
  *) echo "gitleaks.sh does not support $(uname -s) $(uname -m)." >&2; exit 2 ;;
esac

cache="$root/node_modules/.cache/gitleaks"
archive="$cache/gitleaks_${version}_${platform}.tar.gz"
mkdir -p "$cache"
if [[ ! -f "$archive" ]]; then
  part="$(mktemp "$cache/download.XXXXXX")"
  curl -fsSL --retry 3 -o "$part" "https://github.com/gitleaks/gitleaks/releases/download/v${version}/gitleaks_${version}_${platform}.tar.gz"
  mv "$part" "$archive"
fi

# Checked on every run, also when the archive comes from the cache.
if command -v sha256sum >/dev/null; then actual="$(sha256sum "$archive")"; else actual="$(shasum -a 256 "$archive")"; fi
if [[ "${actual%% *}" != "$sha256" ]]; then
  rm -f "$archive"
  echo "The checksum of gitleaks $version does not match. The download was deleted." >&2
  exit 2
fi

bin="$(mktemp -d)"
trap 'rm -rf "$bin"' EXIT
tar -xzf "$archive" -C "$bin" gitleaks

if [[ $# -eq 0 ]]; then set -- git "$root"; fi
"$bin/gitleaks" "$@" --config "$root/.gitleaks.toml" --redact --no-banner --verbose
