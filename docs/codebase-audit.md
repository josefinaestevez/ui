# Codebase audit: `@josefinaestevez/ui` v0.4.0

2026-12-07, `main` at `3583790`, with the updated `/codebase-audit` (security and scalability). Analysis only. Replaces the 2026-12-05 report: its 13 findings are fixed (#65).

## 1. Snapshot

React 19, TypeScript 6 (strict), Tailwind CSS 4 theme, `cva` + `cn()` (clsx + tailwind-merge), tsup (unbundled ESM), Storybook 11, Vitest in four projects (jsdom, stories, real-browser keyboard tests, screenshots), Changesets with npm trusted publishing. 11 components, 165 unit tests at 98.6% statements / 97.3% branches, every story checked by axe and screenshotted. Lint, typecheck and tests pass on Node 26; `npm audit`: 0 vulnerabilities.

This is the strongest repo of the set. Since the last audit every finding was fixed with tests, and `Dialog` and `TextField` were added with unusual care (focus return, `<Activity>`, Strict Mode, backdrop drags). What's left is around the edges: the release job's exposure to install scripts, a manual sync between the theme and `cn()`, two small API gaps, and nothing an interviewer can click without cloning.

An interviewer would notice:

- 👍 Testing depth: stories as tests with axe, real-key browser tests, pixel-exact visual baselines in the Playwright image.
- 👍 Release engineering: Changesets, trusted publishing, SHA-pinned actions, a stale-run gate, a packed-tarball check against a real Next.js app.
- 👎 No hosted Storybook: the components can only be seen by cloning (F6).

## 2. Findings

| ID  | Issue | Area         | Finding                                                                                 | Location                                  | Severity | Effort |
| --- | ----- | ------------ | --------------------------------------------------------------------------------------- | ----------------------------------------- | -------- | ------ |
| F1  | #71   | Security     | The release job runs dependency install scripts while it holds publish and write tokens | `.github/workflows/release.yml:62`        | Med      | S      |
| F2  | #72   | Security     | Dependabot can propose a version published minutes earlier (no cooldown)                | `.github/dependabot.yml`                  | Low      | S      |
| F3  | #73   | Scalability  | The tailwind-merge token list is kept in sync with `theme.css` by hand                  | `src/utils/cn.ts:11-20`, `theme.css:3-17` | Med      | S      |
| F4  | #74   | Correctness  | `Header` and `Footer` key links by `href`, so two links to the same URL collide         | `Header.tsx:63`, `Footer.tsx:33`          | Low      | S      |
| F5  | #75   | API          | `Footer` can't pass router props (`prefetch`…) the way `Header` can                     | `Footer.tsx:5-16`                         | Low      | S      |
| F6  | #76   | Presentation | No hosted Storybook                                                                     | `README.md:7`                             | Med      | M      |

## 3. Details

### F1. Install scripts in the release job

The `release` job has `contents: write` and `id-token: write` (npm trusted publishing) and runs a plain `npm ci`, so any dependency's `preinstall`/`postinstall` runs with those credentials in reach. Today only `esbuild` and `fsevents` declare install scripts, but a compromised release of any of the 544 packages in the lockfile could add one, and Dependabot's monthly group merges many at once. The `check-package` job already avoids this for the fixture (`--ignore-scripts`).

```yaml
- run: npm ci --ignore-scripts
```

`esbuild` (used by tsup) ships its binary as a platform optional dependency, so the build works without its postinstall; confirm with `npm ci --ignore-scripts && npm run build` before merging. Do the same in `ci.yml` for symmetry.

### F2. Dependabot cooldown

A malicious version is usually caught and pulled within days. A cooldown makes Dependabot wait before proposing a new version (security updates are exempt):

```yaml
cooldown:
  default-days: 7
```

Add it to both ecosystems. It belongs in project-template's `core/.github/dependabot.yml` too, so every repo gets it.

### F3. Theme tokens and `cn()`

`cn()` only resolves conflicts for tokens listed in `extendTailwindMerge`; an unlisted `--text-*` or `--shadow-*` token is taken for a colour and silently removes the real text or shadow colour. `CLAUDE.md` asks to keep the two in sync, and the list is right today, but nothing checks it as tokens are added. A unit test can read `theme.css` and compare:

```ts
const css = readFileSync("src/styles/theme.css", "utf8");
const colours = [...css.matchAll(/--color-(arcana-[\w-]+):/g)].map((m) => m[1]);
const animations = [...css.matchAll(/^\s*--animate-([\w-]+):/gm)].map((m) => m[1]);
// export the theme lists from cn.ts (or read twMerge's config) and assert they contain these
```

### F4. Keys by `href`

`key={item.href}` and `key={link.href}` warn and can mis-reconcile when two links share a URL (e.g. "Home" and the brand both to `/`, or the same page under two labels). Use the index as a tie-break: `key={`${item.href}-${i}`}`, or the index alone, since the lists are static.

### F5. `Footer` link props

`Header` is generic over the link component and accepts `linkProps` per item; `Footer`'s `linkComponent` is a plain `LinkComponent` and its links take only `href` and `label`. An app that wants `prefetch={false}` on footer links (legal pages) has to wrap the component. Mirror `Header`: `Footer<C>` with `FooterLink<C>` carrying `linkProps`.

### F6. Hosted Storybook

The README's screenshot is the only way to see the components without cloning. `build-storybook` already runs in CI; publishing `storybook-static/` to GitHub Pages from the Release workflow (on publish, so it matches npm) gives a link for the README, the npm page and a portfolio. Keep it out of the publishing job: a separate job with `pages: write` and `id-token: write` only.

## 4. Security summary

| Point                          | Status | Note                                                                                                        |
| ------------------------------ | ------ | ----------------------------------------------------------------------------------------------------------- |
| Secrets & config               | 🟢     | No secrets; trusted publishing (no npm token); `.env*` ignored; secret scanning and push protection on      |
| Dependencies & Actions         | 🟡     | F1, F2. `npm audit` 0; actions pinned by SHA; checkouts don't keep the token; CodeQL on                     |
| Authentication & authorization | ➖     | By design: no auth or data logic in components (`CLAUDE.md`)                                                |
| Untrusted input                | 🟢     | No `dangerouslySetInnerHTML` or `innerHTML`; links render through React 19, which blocks `javascript:` URLs |
| Browser hardening              | ➖     | A library: headers and CSP belong to the apps. Components need no inline scripts or `eval`                  |
| Errors & data exposure         | ➖     | No network, storage or logging                                                                              |

Provenance: #44 already tracks it; releases since #47 should carry an attestation, but 0.4.0 (published before #47) has none, so the README's "Releases carry a provenance attestation" isn't visible on npm yet.

## 5. Quick wins

1. F1 (one flag, verify the build) · 2. F2 · 3. F4 · 4. F3

## 6. Strengths

- Every finding of the last audit fixed with a test that pins the behaviour (override contract, touch targets, reduced motion, contrast).
- `Dialog` handles the hard cases most libraries skip: refusing a close, `<form method="dialog">`, Chrome's uncancellable Escape, `<Activity>`, focus return after unmount, backdrop drags.
- `TextField` and `inputVariants` share one style, including the error state through `aria-invalid`.
- Contrast is tested (`theme-contrast.test.ts`), not only documented.
- The package is checked as the apps install it: packed tarball, publint, attw, `"use client"` survival, a Next.js build, and the compiled CSS.
- Comments explain decisions in place (why `open:flex`, why `||` for ids, why the error comes before the hint).

## 7. Proposed plan

| Batch                  | Findings   | Release                |
| ---------------------- | ---------- | ---------------------- |
| 1. Supply chain        | F1, F2     | none (CI only)         |
| 2. Guard rails and API | F3, F4, F5 | patch (F4), minor (F5) |
| 3. Hosted Storybook    | F6         | none (CI and README)   |
