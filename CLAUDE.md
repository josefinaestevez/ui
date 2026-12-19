# CLAUDE.md

`@josefinaestevez/ui`: shared design system for Veyra and Phase. Tailwind CSS 4 theme tokens plus a small set of accessible React 19 components. See `README.md` and `AUDIT.md`.

## Stack

- TypeScript, React 19, Tailwind CSS 4 (`@theme` in `src/styles/theme.css`).
- Variants with `class-variance-authority`; classes merged with `cn()` (`clsx` + `tailwind-merge`, `src/utils/cn.ts`).
- Built with tsup (ESM only, unbundled, `.d.ts` emitted, `"use client"` preserved).
- Vitest + Testing Library (jsdom), Storybook 11 with the Vitest and a11y addons (stories run as tests in Chromium via Playwright), ESLint (flat config).
- Releases with Changesets, published to npm from `.github/workflows/release.yml`.

## Run, test, build

```sh
npm install
npm run storybook        # http://localhost:6006
npm test                 # unit tests (jsdom)
npm run test:coverage    # unit tests with v8 coverage; fails below the thresholds
npm run test:stories     # stories in Chromium with axe and play functions, plus src/test/browser/ (first: npx playwright install chromium)
npm run test:visual:docker              # screenshot of every story vs the Linux baselines, in the Playwright image (needs Docker)
npm run test:visual:docker -- --update  # regenerate the baselines after an intended visual change
npm run lint
npm run format:check     # Prettier (npm run format to fix)
npm run typecheck
npm run build            # dist/
npm run build-storybook
npm run check:package    # pack, publint, attw, then build fixtures/next-app against the tarball
```

CI (`.github/workflows/ci.yml`) runs lint, format:check, typecheck, test:coverage, test:stories, build, build-storybook and check:package on every PR, and a `visual` job (`npm run test:visual` in the `mcr.microsoft.com/playwright` image whose tag must equal the `playwright` version in the lockfile). When `visual` fails it uploads the diffs (`visual-diffs`) and regenerated baselines (`visual-baselines`); see README, "Visual regression tests". The Storybook workflow (`.github/workflows/storybook.yml`) builds Storybook on every push to main and deploys it to GitHub Pages (https://josefinaestevez.github.io/ui/); it is a separate workflow because npm trusted publishing trusts every job in `release.yml` that can mint an OIDC token, and the deploy needs one. The Release workflow runs lint, typecheck, test, check:package and test:stories in a read-only `check-package` job that the `release` job needs (the privileged job only installs, versions, builds and publishes), and versions with `npm run version-packages` (`changeset version` plus a `package-lock.json` sync); a run with pending changesets versions only if its commit is still main's head (a `gate` step), so a queued run can't rebuild the Version Packages PR from a stale tree; it also skips versioning (with a warning) while `package.json` holds a version missing from npm (a cancelled Version Packages merge run, to re-run). Publish runs always go ahead. The concurrency group is per branch. It can also be started by hand (`workflow_dispatch`, main only). `ci.yml`, `release.yml` and `storybook.yml` pin actions by commit SHA (with the version in a comment; `links.yml` is the template's, which pins only third-party actions) and npm by exact version (`npm install -g npm@…`); bump them in every workflow together (the npm version also in `scripts/visual-docker.sh`). Dependency installs in CI, the Release and Storybook workflows and `test:visual:docker` use `npm ci --ignore-scripts`, so no dependency's install script runs there (in the Release workflow it would run next to the publish token); a local `npm install` still runs them. A new dependency that needs one must be checked first. Dependabot waits 7 days (`cooldown`) before proposing a new version. `package.json` `overrides` forces `glob` 14.0.7 under Storybook's `@joshwooding/vite-plugin-react-docgen-typescript` 0.7 (which asks for `^13`) to clear the glob/minimatch advisories; drop it once Storybook depends on a plugin release without glob (0.8+).

`check:package` (`scripts/check-package.sh`) checks the package as the apps install it: `npm pack`, `publint --strict`, `attw --profile esm-only` (the package is ESM-only, so the CommonJS resolutions are expected to fail), a check that every `"use client"` module keeps its directive, then installs the tarball into a temporary copy of `fixtures/next-app` (Next.js + Tailwind 4) and type-checks and builds it. The fixture is copied outside the repo, so its install never touches the root lockfile. It has its own `package-lock.json`; after changing its `package.json`, run `npm install --package-lock-only --ignore-scripts` in `fixtures/next-app`. In the Release workflow it runs in a separate read-only job that the publishing job needs. It needs network access for the fixture's install.

## Structure

```
src/components/   One component per file, with Name.test.tsx and Name.stories.tsx next to it
src/styles/       theme.css (tokens) and fonts.css, copied to dist/ on build
src/docs/         Storybook token docs
src/test/         setup.ts (Testing Library setup), theme tests; browser/ has real-browser tests (own tsconfig.json);
                  visual/ has the screenshot tests and their Linux baselines in __screenshots__/ (own tsconfig.json)
src/index.ts      Public exports
src/types.ts      Shared types (e.g. link component props)
src/utils/cn.ts   Class merging; its tailwind-merge config must list the custom `@theme` tokens
src/utils/isPresent.ts  Whether an optional ReactNode slot (title, hint, error) has content
scripts/          check-package.sh (npm run check:package), visual-docker.sh (npm run test:visual:docker)
fixtures/next-app Next.js + Tailwind 4 app built against the packed package (not published)
```

## Conventions

- Components: PascalCase files. Styled primitives (`Button`, `Card`, `Disclosure`, `TextField`) use `forwardRef` and export variant helpers (`buttonVariants`, `cardVariants`, `inputVariants`) so apps can style links and other elements the same way. The helpers wrap a private `cva` and pass its result through `cn()`, so a `className` given to them merges; don't export a raw `cva`. `Button` is a Client Component, so `buttonVariants` lives in `buttonVariants.ts` without `"use client"` and stays callable from Server Components.
- Styling: Tailwind utilities with the role tokens only (`surface`, `text`, `text-secondary`, `text-muted`, `accent`, `danger`, `font-display`, `font-text`), so each app can theme them; the `arcana-*` colours and `font-serif`/`font-sans` are deprecated aliases kept for the apps until 0.13.0, the first minor after Veyra moves to the role names (veyra#279) (then removed from `theme.css`, `cn.ts`, `src/test/theme-tokens.test.ts`, the token story and the README, and `--default-font-family: --theme(--font-text)` added to `theme.css`, since the page's default font follows `font-text` only through `--font-sans`), not for new code here; no hard-coded colours. Merge a caller's `className` with `cn()` (last), never `clsx`, so overrides win; the one exception is `NavLink`'s active colour, merged after it so the active state stays visible. When adding a theme token to `theme.css`, add it under its matching key in `themeTokens` in `src/utils/cn.ts` (an unlisted `--text-*` or `--shadow-*` token is mistaken for a colour); `src/test/theme-tokens.test.ts` fails until you do. Change the shared look here, not in the apps.
- No routing, auth or data logic in components. Links go through an injectable `linkComponent`.
- Relative imports use `.js` extensions (ESM).
- Formatting is Prettier (`.prettierrc`, `.prettierignore`; Node version in `.nvmrc`, which CI reads): double quotes, semicolons, es5 trailing commas, 2 spaces, 120 columns.
- Accessibility is a requirement. Tests query by role with Testing Library and use `user-event` for interactions; every interactive component has keyboard tests (Tab order, Enter/Space) and state tests. Assert classes only for the public variant API, the `className` override contract or styling jsdom can't observe (touch targets, focus ring, motion); otherwise assert behaviour.
- Coverage (`npm run test:coverage`, `@vitest/coverage-v8`) must stay above the thresholds in `vite.config.ts`; CI fails below them. jsdom doesn't implement `<summary>` keyboard activation, so `Disclosure.test.tsx` emulates it.
- Every story is a test (`vite.config.ts` has four Vitest projects: `unit` in jsdom, `storybook`, `browser` and `visual` in Chromium). `a11y.test: "error"` in `.storybook/preview.ts` makes any axe violation fail; fix the cause rather than disabling a rule, and if a rule must be disabled, do it for that story only with a comment linking a follow-up issue. Keyboard flows go in a `play` function; when they rely on native behaviour that synthetic events don't trigger (e.g. Enter on `<summary>`), add them to `src/test/browser/`, whose tests press real keys (`vitest/browser`; type-checked by its own `tsconfig.json`, since those matcher types clash with the unit tests').
- Every story is also a screenshot (Vitest project `visual`, `src/test/visual/`). A PR that changes how something looks commits the regenerated baselines (`npm run test:visual:docker -- --update`, or the `visual-baselines` CI artifact); the PNG diff is how the reviewer approves it. Never generate baselines outside the Playwright image (macOS renders differ). Tag animated stories `motion` to add reduced-motion frames. Plays don't run in the visual tests: use `parameters.visual` (`args`, `page`) to capture an opened state, as `Dialog.stories.tsx` does. Keep stories deterministic (no dates, random values or network).
- Every PR that changes the package needs a changeset (`npm run changeset`).

## Workflow

Claude Code commands live in `.claude/commands/`, except `/code-review`, which is built into Claude Code:

- `/qa-feature <description>`: run before every deploy.
- `/qa-app`: full QA pass before releases or sharing the project.
- `/codebase-audit [path]`: periodic review of code quality, security and scalability.
- `/readme [focus]`: check the README against the code and rewrite it.
- `/seo-audit [pages]`: check crawlability, metadata, canonical URLs and structured data. The only site here is the hosted Storybook (`npm run build-storybook`, served under `/ui/`; `npm run build` builds the package, not a site), so run it only when that site changes.
- `/code-review high <PR>`: run after opening a PR, and fix what it finds before calling the PR ready.

The commands are the template's, unchanged; copy them from `project-template/core/.claude/commands/` when it changes (`project-template`'s `scripts/check-conformance.sh` fails until they match).

Reports are saved in `docs/codebase-audit.md`, `docs/seo-audit.md` and `docs/qa/`.

Findings we keep from the other commands become GitHub issues labelled `P0` (exploitable now or breaks the app), `P1` or `P2`; fixes close them (`Closes #N`). `/code-review` findings are fixed in the PR itself, not filed as issues.

## Differences from project-template

This repo follows `project-template` (`core/`) except for:

- `.prettierignore` also skips generated files (`dist/`, `coverage/`, `storybook-static/`, lockfiles, `CHANGELOG.md`, `.changeset/`, visual baselines).
- `.gitignore` adds the library's build, Storybook and visual-test output, and leaves out the Next app and Nuxt entries (`/out`, `playwright-report`, `test-results`, `/.nuxt`, ...).
- `dependabot.yml` and `links.yml` differ from `core/` only in comments.
- PR template has two extra checks (changeset, visual baselines).
- CI is not the template's `ci.yml`: the stack is a Storybook, tsup and Changesets library with its own `ci.yml` (job `ci`, not `check`; the repo requires no checks, since the bot-opened Version Packages PR gets no CI, so its settings are applied with `apply-repo-settings.sh josefinaestevez/ui --checks none --allow-actions-prs`) and `release.yml`. No dev server, so no `dev` script beyond `tsup --watch`.
- `engines.node` is `>=26`, not the template's `26.x`: it is a published library, so it sets a minimum for the apps that install it rather than pinning a runtime.
