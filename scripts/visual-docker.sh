#!/usr/bin/env bash
# Runs the visual tests (`vitest --project visual`) in the official Playwright image, the
# same Linux environment CI uses, so the screenshots match the committed baselines from any OS.
#   npm run test:visual:docker                     compare with the baselines (extra args go to vitest)
#   npm run test:visual:docker -- --update         regenerate every baseline (stale ones are removed)
# The image tag follows the Playwright version in package-lock.json; CI's visual job pins the same.
set -euo pipefail

# Same npm as .github/workflows/ (ci.yml, release.yml, storybook.yml); bump them together.
npm_version="11.21.3"

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker is required: https://docs.docker.com/get-docker/" >&2
  exit 1
fi

version="$(node -p 'require("./package-lock.json").packages["node_modules/playwright"].version')"
image="mcr.microsoft.com/playwright:v${version}-noble"
baselines="src/test/visual/__screenshots__"

update=false
for arg in "$@"; do
  case "$arg" in
    --update | -u) update=true ;;
  esac
done

backup=""
restore() {
  local status=$?
  if [[ -n "$backup" ]]; then
    if [[ $status -ne 0 ]]; then
      echo "The run failed; restoring the previous baselines." >&2
      rm -rf "$baselines"
      mkdir -p "$baselines"
      cp -R "$backup/." "$baselines/"
    fi
    rm -rf "$backup"
  fi
  exit "$status"
}
trap restore EXIT

if [[ "$update" == true ]]; then
  if [[ $# -ne 1 ]]; then
    # A filtered update would regenerate only some baselines while the rest are removed.
    echo "--update regenerates every baseline and takes no other arguments." >&2
    exit 1
  fi
  # Regenerate from scratch so screenshots of renamed or deleted stories don't linger. The old
  # baselines are moved aside and put back if the run fails.
  backup="$(mktemp -d)"
  mkdir -p "$baselines"
  cp -R "$baselines/." "$backup/"
  find "$baselines" -name '*-linux.png' -delete
fi

# Created by the host user, so the anonymous volume below doesn't leave a root-owned directory.
mkdir -p node_modules

echo "==> Running the visual tests in $image"
# Git Bash on Windows would otherwise rewrite the container paths (/work) into Windows paths.
export MSYS_NO_PATHCONV=1
# node_modules lives in an anonymous volume: the container installs Linux binaries without
# touching the host's. linux/amd64 like CI's runners: on Apple silicon an arm64 Chromium can
# render slightly differently. Files the container writes are handed back to the host user.
docker run --rm --init --ipc=host --platform linux/amd64 \
  -v "$root":/work -v /work/node_modules -w /work \
  -e CI=true -e HOST_UID="$(id -u)" -e HOST_GID="$(id -g)" -e NPM_VERSION="$npm_version" \
  "$image" \
  bash -c 'npm install -g --no-audit --no-fund --loglevel=error "npm@$NPM_VERSION" \
    && npm ci --ignore-scripts --no-audit --no-fund --loglevel=error \
    && { npx vitest run --project visual "$@"; status=$?; } \
    ; chown -R "$HOST_UID:$HOST_GID" src/test/visual/__screenshots__ .vitest 2>/dev/null; exit "${status:-1}"' \
  visual "$@"
