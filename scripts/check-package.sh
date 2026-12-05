#!/usr/bin/env bash
# Checks the package the way Phase and Veyra consume it: packs it with `npm pack`,
# lints the tarball with publint and attw, then installs it into a throwaway copy of
# fixtures/next-app and type-checks and builds that Next.js + Tailwind 4 app.
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

cd "$root"

echo "==> Packing (runs the build via prepack)"
npm pack --pack-destination "$work" --silent >/dev/null
tarball="$(ls "$work"/*.tgz)"
echo "    $(basename "$tarball")"

echo "==> publint"
npx --no-install publint run "$tarball" --strict

echo "==> attw"
# ESM-only package: the esm-only profile skips the node10 and node16 (from CJS)
# resolutions, where `require()` of an ESM file is the expected result. The CSS
# entry points have no types to check; publint and the fixture build cover them.
npx --no-install attw "$tarball" --profile esm-only --exclude-entrypoints ./theme.css ./fonts.css

echo "==> \"use client\" directive"
# Next.js needs the directive at the top of each client module. LanguageSwitcher
# uses state, so it has to keep it after the build.
if ! tar -xzOf "$tarball" package/dist/components/LanguageSwitcher.js | head -n 1 | grep -qF '"use client"'; then
  echo "error: dist/components/LanguageSwitcher.js lost its \"use client\" directive" >&2
  exit 1
fi

echo "==> Fixture app (fixtures/next-app)"
# Copied outside the repo so its install can't touch the root lockfile or
# resolve anything from the root node_modules.
app="$work/next-app"
rsync -a --exclude node_modules --exclude .next --exclude next-env.d.ts "$root/fixtures/next-app/" "$app/"
cd "$app"
npm install --no-package-lock --no-audit --no-fund "$tarball"
npm run typecheck
NEXT_TELEMETRY_DISABLED=1 npm run build

echo "==> Checking the compiled CSS"
css="$(find .next/static -name '*.css' -exec cat {} +)"
# Tailwind skips unknown utilities silently, so look for them in the output:
# - bg-arcana-ink is used by the fixture itself (needs theme.css's tokens);
# - bg-arcana-accent only by Button's primary variant (needs theme.css's @source
#   to scan the package's dist);
# - @font-face only comes from fonts.css.
for needle in "bg-arcana-ink" "bg-arcana-accent" "@font-face"; do
  if ! grep -qF -- "$needle" <<<"$css"; then
    echo "error: '$needle' is missing from the fixture's compiled CSS" >&2
    exit 1
  fi
done

echo "Package check passed."
