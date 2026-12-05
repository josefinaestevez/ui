# CLAUDE.md

`@josefinaestevez/ui`: shared design system for Veyra and Phase. Tailwind CSS 4 theme tokens plus a small set of accessible React 19 components. See `README.md` and `AUDIT.md`.

## Stack

- TypeScript, React 19, Tailwind CSS 4 (`@theme` in `src/styles/theme.css`).
- Variants with `class-variance-authority`; classes merged with `cn()` (`clsx` + `tailwind-merge`, `src/utils/cn.ts`).
- Built with tsup (ESM only, unbundled, `.d.ts` emitted, `"use client"` preserved).
- Vitest + Testing Library (jsdom), Storybook 10, ESLint (flat config).
- Releases with Changesets, published to npm from `.github/workflows/release.yml`.

## Run, test, build

```sh
npm install
npm run storybook        # http://localhost:6006
npm test                 # Vitest
npm run test:coverage    # Vitest with v8 coverage; fails below the thresholds
npm run lint
npm run typecheck
npm run build            # dist/
npm run build-storybook
npm run check:package    # pack, publint, attw, then build fixtures/next-app against the tarball
```

CI (`.github/workflows/ci.yml`) runs lint, typecheck, test:coverage, build, build-storybook and check:package on every PR. The Release workflow runs check:package before publishing, and versions with `npm run version-packages` (`changeset version` plus a `package-lock.json` sync). Both workflows pin actions by commit SHA (with the version in a comment) and npm by exact version (`npm install -g npm@…`); bump them in both files together. `package.json` `overrides` forces `glob` 14.0.7 under Storybook's `@joshwooding/vite-plugin-react-docgen-typescript` 0.7 (which asks for `^13`) to clear the glob/minimatch advisories; drop it once Storybook depends on a plugin release without glob (0.8+).

`check:package` (`scripts/check-package.sh`) checks the package as the apps install it: `npm pack`, `publint --strict`, `attw --profile esm-only` (the package is ESM-only, so the CommonJS resolutions are expected to fail), a check that every `"use client"` module keeps its directive, then installs the tarball into a temporary copy of `fixtures/next-app` (Next.js + Tailwind 4) and type-checks and builds it. The fixture is copied outside the repo, so its install never touches the root lockfile. It has its own `package-lock.json`; after changing its `package.json`, run `npm install --package-lock-only --ignore-scripts` in `fixtures/next-app`. In the Release workflow it runs in a separate read-only job that the publishing job needs. It needs network access for the fixture's install.

## Structure

```
src/components/   One component per file, with Name.test.tsx and Name.stories.tsx next to it
src/styles/       theme.css (tokens) and fonts.css, copied to dist/ on build
src/docs/         Storybook token docs
src/test/setup.ts Testing Library setup
src/index.ts      Public exports
src/types.ts      Shared types (e.g. link component props)
src/utils/cn.ts   Class merging; its tailwind-merge config must list the custom `@theme` tokens
scripts/          check-package.sh (npm run check:package)
fixtures/next-app Next.js + Tailwind 4 app built against the packed package (not published)
```

## Conventions

- Components: PascalCase files. Styled primitives (`Button`, `Card`, `Disclosure`) use `forwardRef` and export variant helpers (`buttonVariants`, `cardVariants`) so apps can style links the same way. The helpers wrap a private `cva` and pass its result through `cn()`, so a `className` given to them merges; don't export a raw `cva`. `Button` is a Client Component, so `buttonVariants` lives in `buttonVariants.ts` without `"use client"` and stays callable from Server Components.
- Styling: Tailwind utilities with `arcana-*` tokens only; no hard-coded colours. Merge a caller's `className` with `cn()` (last), never `clsx`, so overrides win; the one exception is `NavLink`'s active colour, merged after it so the active state stays visible. When adding a theme token to `theme.css`, add it under its matching key in the config in `src/utils/cn.ts` (an unlisted `--text-*` or `--shadow-*` token is mistaken for a colour). Change the shared look here, not in the apps.
- No routing, auth or data logic in components. Links go through an injectable `linkComponent`.
- Relative imports use `.js` extensions (ESM); double quotes and semicolons.
- Accessibility is a requirement. Tests query by role with Testing Library and use `user-event` for interactions; every interactive component has keyboard tests (Tab order, Enter/Space) and state tests. Assert classes only for the public variant API, the `className` override contract or styling jsdom can't observe (touch targets, focus ring, motion); otherwise assert behaviour.
- Coverage (`npm run test:coverage`, `@vitest/coverage-v8`) must stay above the thresholds in `vite.config.ts`; CI fails below them. jsdom doesn't implement `<summary>` keyboard activation, so `Disclosure.test.tsx` emulates it.
- Every PR that changes the package needs a changeset (`npm run changeset`).

## Workflow

Claude Code commands live in `.claude/commands/`:

- `/qa-feature <description>`: run before every deploy.
- `/qa-app`: full QA pass before releases or sharing the project.
- `/code-review [path]`: periodic code-quality review.

Reports are saved in `docs/code-review.md` and `docs/qa/`.
