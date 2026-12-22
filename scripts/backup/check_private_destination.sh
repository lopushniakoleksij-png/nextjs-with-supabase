#!/usr/bin/env bash
# Offqira PRIVATE DESTINATION PREFLIGHT ONLY. Does not connect, read or export DB.
set -euo pipefail
umask 077

if [[ "$#" -ne 1 || -z "$1" ]]; then
  echo "BLOCKED: provide exactly one destination directory path" >&2
  exit 2
fi
dir="$1"
if [[ ! -d "$dir" || -L "$dir" ]]; then
  echo "BLOCKED: destination must be an existing real directory, not a symlink" >&2
  exit 2
fi

# Resolve the effective path and reject common shared/download destinations.
resolved="$(cd -- "$dir" && pwd -P)"
case "$resolved/" in
  */Downloads/*|*/Desktop/*|*/Public/*|*/Dropbox/*|*/OneDrive/*|*/Mobile\ Documents/*|*/.git/*|*/node_modules/*)
    echo "BLOCKED: shared/download/source-code paths are not suitable for private exports" >&2
    exit 2
    ;;
esac

# Check owner and permissions without changing an existing directory.
if stat -f '%u' "$resolved" >/dev/null 2>&1; then
  owner="$(stat -f '%u' "$resolved")"
  mode="$(stat -f '%Lp' "$resolved")"
else
  owner="$(stat -c '%u' "$resolved")"
  mode="$(stat -c '%a' "$resolved")"
fi
if [[ "$owner" != "$(id -u)" || "$mode" != "700" ]]; then
  echo "BLOCKED: destination must be owned by current user and mode 0700" >&2
  exit 2
fi
if [[ -e "$resolved/.git" || -e "$resolved/.vercel" ]]; then
  echo "BLOCKED: repository or deployment directories are forbidden" >&2
  exit 2
fi

echo "PRIVATE_DESTINATION=PASS"
if command -v gpg >/dev/null 2>&1; then
  echo "ENCRYPTION_TOOL_GPG=AVAILABLE"
else
  echo "ENCRYPTION_TOOL_GPG=UNAVAILABLE"
fi
echo "DATABASE_CONNECTION=NOT_ATTEMPTED"
echo "LIVE_BACKUP=NOT_TAKEN"
echo "PRODUCTION_RELEASE=NO_GO"
