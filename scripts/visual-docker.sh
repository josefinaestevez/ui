#!/usr/bin/env bash
# Runs the visual tests (`vitest --project visual`) in the official Playwright image, the
# same Linux environment CI uses, so the screenshots match the committed baselines from any OS.
#   npm run test:visual:docker               compare with the baselines
#   npm run test:visual:docker -- --update   regenerate every baseline (stale ones are removed)
# The image tag follows the Playwright version in package-lock.json; CI's visual job pins the same.
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker is required: https://docs.docker.com/get-docker/" >&2
  exit 1
fi

version="$(node -p 'require("./package-lock.json").packages["node_modules/playwright"].version')"
image="mcr.microsoft.com/playwright:v${version}-noble"
baselines="src/test/visual/__screenshots__"

for arg in "$@"; do
  if [[ "$arg" == "--update" || "$arg" == "-u" ]]; then
    # Regenerate from scratch so screenshots of renamed or deleted stories don't linger.
    find "$baselines" -name '*-linux.png' -delete 2>/dev/null || true
  fi
done

echo "==> Running the visual tests in $image"
# node_modules lives in an anonymous volume: the container installs Linux binaries without
# touching the host's. Files the container writes are handed back to the host user.
# linux/amd64 like CI's runners: on Apple silicon an arm64 Chromium can render slightly differently.
docker run --rm --init --ipc=host --platform linux/amd64 \
  -v "$root":/work -v /work/node_modules -w /work \
  -e CI=true -e HOST_UID="$(id -u)" -e HOST_GID="$(id -g)" \
  "$image" \
  bash -c 'npm ci --no-audit --no-fund --loglevel=error \
    && { npx vitest run --project visual "$@"; status=$?; } \
    ; chown -R "$HOST_UID:$HOST_GID" src/test/visual/__screenshots__ .vitest 2>/dev/null; exit "${status:-1}"' \
  visual "$@"
