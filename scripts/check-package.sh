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
npm pack --pack-destination "$work"
tarball="$(ls "$work"/*.tgz)"

echo "==> publint"
npx --no-install publint run "$tarball" --strict

echo "==> attw"
# ESM-only package: the esm-only profile skips the node10 and node16 (from CJS)
# resolutions, where `require()` of an ESM file is the expected result. The CSS
# entry points have no types to check; publint and the fixture build cover them.
npx --no-install attw "$tarball" --profile esm-only --exclude-entrypoints ./theme.css ./fonts.css

echo "==> \"use client\" directives"
# Next.js needs the directive at the top of each client module, so every source
# file that starts with it must still start with it in the tarball.
mkdir "$work/unpacked"
tar -xzf "$tarball" -C "$work/unpacked"
while IFS= read -r src; do
  rel="${src#src/}"
  out="$work/unpacked/package/dist/${rel%.*}.js"
  if [[ ! -f "$out" ]]; then
    echo "error: $src has no built file at dist/${rel%.*}.js" >&2
    exit 1
  fi
  if ! grep -qE '^"use client";?$' <(head -n 1 "$out"); then
    echo "error: dist/${rel%.*}.js lost the \"use client\" directive from $src" >&2
    exit 1
  fi
done < <(grep -rlE --include='*.ts' --include='*.tsx' --exclude='*.test.tsx' --exclude='*.stories.tsx' '^"use client"' src)

echo "==> Fixture app (fixtures/next-app)"
# Copied outside the repo so its install can't touch the root lockfile or resolve
# anything from the root node_modules. Its own lockfile pins every dependency but
# the package under test; scripts are off because nothing in it needs them and
# the Release workflow shouldn't run third-party install scripts.
app="$work/next-app"
cp -R "$root/fixtures/next-app" "$app"
rm -rf "$app/node_modules" "$app/.next" "$app/next-env.d.ts"
cd "$app"
npm ci --ignore-scripts --no-audit --no-fund
npm install --no-save --ignore-scripts --no-audit --no-fund "$tarball"
npm run typecheck
NEXT_TELEMETRY_DISABLED=1 npm run build

echo "==> Checking the compiled CSS"
css="$(find .next/static -name '*.css' -exec cat {} +)"
# Tailwind skips unknown utilities silently, so look for them in the output:
# - bg-surface and text-text-secondary are used by the fixture itself (colour roles: need theme.css's tokens);
# - bg-accent only by Button's primary variant (needs theme.css's @source
#   to scan the package's dist);
# - .display-title is an @utility in theme.css, used only by NotFound and ErrorState in the package's dist;
# - @font-face only comes from fonts.css.
for needle in "bg-surface" "text-text-secondary" "bg-accent" ".display-title" "@font-face"; do
  if ! grep -qF -- "$needle" <<<"$css"; then
    echo "error: '$needle' is missing from the fixture's compiled CSS" >&2
    exit 1
  fi
done

# The page's default font is font-text (theme.css's --default-font-family), not Tailwind's sans stack.
if ! grep -qE '(html,:host|:host,html)\{[^}]*font-family:var\(--font-inter' <<<"$css"; then
  echo "error: the page's default font doesn't follow font-text in the fixture's compiled CSS" >&2
  exit 1
fi

echo "Package check passed."
