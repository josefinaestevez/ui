# @josefinaestevez/ui

The shared design system behind [Veyra](https://veyra-one.vercel.app) and [Phase](https://phase-sandy.vercel.app): theme tokens for Tailwind CSS 4 and a small set of accessible React 19 components. Both apps consume this package, so a change to a colour, a font or the header lands in both in one release.

What's inside:

- `theme.css`: the `arcana` colour palette, font stacks, animations and base styles as a Tailwind 4 `@theme`
- `fonts.css`: self-hosted Cormorant Garamond and Inter (optional)
- Components: `Button`, `Card`, `Disclosure`, `Header`, `NavLink`, `LanguageSwitcher`, `Footer`, `Spinner`

The components carry no routing, auth or data logic. Links are rendered through an injectable `linkComponent`, so the package works with Next.js without depending on it. `AUDIT.md` explains how the two apps were reconciled.

## Install

```sh
npm install @josefinaestevez/ui
```

Peer dependencies: `react` and `react-dom` 19, `tailwindcss` 4.

## Tailwind setup

In the app's global stylesheet, import the theme after Tailwind:

```css
@import "tailwindcss";
@import "@josefinaestevez/ui/theme.css";
```

Tailwind does not scan `node_modules`, so the theme registers the package's compiled components as a source itself. If your setup ignores that, or you prefer to be explicit, add the path relative to the stylesheet (this example is for `app/globals.css`):

```css
@source "../node_modules/@josefinaestevez/ui/dist";
```

### Migrating an app that has its own `arcana` theme

Veyra and Phase define the palette themselves, with the accent called `arcana-gold`. In this package it is `arcana-accent` (the colour is purple). Tailwind silently skips utilities it doesn't know, so after removing the app's own `@theme` block, `bg-arcana-gold` and friends would render unstyled with no build error. Rename them first:

```sh
grep -rl arcana-gold src app components lib 2>/dev/null | xargs sed -i '' 's/arcana-gold/arcana-accent/g'   # macOS sed
grep -rn arcana-gold . --include='*.ts*' --include='*.css' --exclude-dir=node_modules   # should print nothing
```

## Colours

| Token | Value | Use |
| --- | --- | --- |
| `arcana-ink` | `#0d0d0f` | Page background, text on accent |
| `arcana-parchment` | `#f5ecd7` | Body text, headings |
| `arcana-accent` | `#a78bfa` | Accent, primary actions, focus rings |
| `arcana-mist` | `#a89f94` | Secondary text, hover state of muted text |
| `arcana-muted` | `#8f877e` | Muted text: captions, labels, navigation |
| `arcana-danger` | `#f87171` | Destructive actions, error text |

Every text colour meets WCAG AA (4.5:1) on ink and on the card surfaces; `AUDIT.md` lists the ratios. For de-emphasised text use `text-arcana-muted`; **don't fade `mist` with opacity** (`text-arcana-mist/50` is 2.68:1 on ink and fails AA). Opacity modifiers are fine for borders, backgrounds and decorative glyphs hidden from assistive tech.

```diff
- <p className="text-xs text-arcana-mist/50">Updated daily</p>
+ <p className="text-xs text-arcana-muted">Updated daily</p>
```

## Fonts

The theme reads `--font-cormorant` and `--font-inter`, falling back to the family names `"Cormorant Garamond"` and `"Inter Variable"`.

**Next.js (recommended): keep `next/font`.** It preloads and subsets the fonts and avoids layout shift. Use the same variable names:

```tsx
import { Cormorant_Garamond, Inter } from "next/font/google";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-cormorant" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

// <html className={`${cormorant.variable} ${inter.variable}`}>
```

**Anywhere else (Storybook, Vite):** install the optional peers and import the bundled stylesheet:

```sh
npm install @fontsource/cormorant-garamond @fontsource-variable/inter
```

```ts
import "@josefinaestevez/ui/fonts.css";
```

The package is ESM-only. Bundlers (Next.js, Vite, Vitest) handle it as is; Jest in CommonJS mode needs it added to `transformIgnorePatterns` so it gets transformed.

## Usage with Next.js

`Header`, `NavLink`, `Footer`, `Card`, `Disclosure` and `Spinner` have no client-side state and render in Server Components. `Button` and `LanguageSwitcher` are marked `"use client"`. `Button` can be rendered from Server Components (`<Button type="submit" aria-disabled>` included) as long as you don't pass functions such as `onClick` from there; `LanguageSwitcher` needs an `onChange` function, so render it from a Client Component. `buttonVariants` and `cardVariants` are plain functions, callable in Server Components.

```tsx
import Link from "next/link";
import { Button, Footer, Header, MORE_BY_JOSEFINA } from "@josefinaestevez/ui";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header
        brand="Veyra"
        brandLabel="Veyra — return to home"
        linkComponent={Link}
        items={[
          { href: "/the-tarot", label: "The Tarot" },
          { href: "/journal", label: "Journal", active: true, linkProps: { prefetch: false } },
        ]}
        actions={<Button variant="ghost" size="sm">Sign in</Button>}
      />
      {children}
      <Footer
        linkComponent={Link}
        links={[{ href: "/feedback", label: "Feedback" }]}
        moreBy={MORE_BY_JOSEFINA.filter((project) => project.label !== "Veyra")}
      />
    </>
  );
}
```

`NavLink` also accepts the link component's own props, so `<NavLink href="/journal" linkComponent={Link} prefetch={false}>` type-checks. Header items pass them through `linkProps`, typed from the `linkComponent` you give the Header.

Below the `sm` breakpoint (640px) the Header puts the brand and actions on one row and the nav on a full-width row under them, so the header is about 105px tall instead of 61px when it has nav items (57px without them). With `fixed`, offset the page content by that height on small screens (for example `pt-28 sm:pt-16`). Nav links, footer links, language buttons and disclosure summaries are at least 44px tall.

Motion respects `prefers-reduced-motion` by default: the floating particles (`animate-float-down`) are hidden, `animate-pulse-glow` stops, `animate-card-enter` fades in without moving, `Spinner` pulses instead of rotating, and smooth scrolling is off. Apps don't need `motion-reduce:` overrides for these. To keep one running anyway, use an arbitrary value (`motion-reduce:animate-[pulse-glow_2s_ease-in-out_infinite]`); a plain `animate-*` class on `Spinner` replaces its spin, and a `motion-reduce:` one replaces its pulse.

Every interactive component uses one focus ring, the `focus-ring` utility from the theme. Use it on your own links and controls too: `<Link className="focus-ring rounded-sm">`.

`Button` with `isLoading` stays focusable (`aria-disabled` and `aria-busy`) and ignores clicks and form submits, so keyboard users don't lose their place. `aria-disabled` on its own does the same without the busy state (only the click and submit are cancelled; other handlers you pass, like `onKeyDown`, still run), for an unavailable action that should stay discoverable; `disabled` removes the button from the tab order. Loading is client state, so `isLoading` usually comes from a Client Component. `Spinner` is a labelled image, not a live region; to announce loading, update text in a persistent `role="status"` element in your app.

`LanguageSwitcher` is controlled, so it plugs into whatever i18n state the app has. Each button shows `label` and is named by it followed by `name` in visually hidden text ("EN English"), so the accessible name contains the visible text:

```tsx
"use client";

import { LanguageSwitcher } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";

const languages = [
  { code: "en", label: "EN", name: "English" },
  { code: "es", label: "ES", name: "Español" },
] as const;

export function Languages() {
  const { language, setLanguage } = useLanguage();
  return <LanguageSwitcher languages={languages} value={language} onChange={setLanguage} />;
}
```

To style a link as a button, use the exported variants: `<Link href="/transits" className={buttonVariants({ size: "lg" })}>`.

For a fully rounded button, pass `shape="pill"` (to `Button` or `buttonVariants`). It only changes the radius; padding still comes from `size`.

```tsx
<Button shape="pill">Calculate my transits</Button>
```

### Card and Disclosure

`Card` is the bordered surface used for content blocks. `variant` is `default` (ink, the usual card), `muted` (fainter, for secondary panels) or `accent` (tinted, for highlighted content). `as` renders a `div` (default), `section`, `article` or `li`. With a `title`, a `section` or `article` is labelled by it; `headingLevel` sets the heading (default `3`) and `eyebrow` adds a small label above it.

`Disclosure` is an expand/collapse built on `<details>`/`<summary>`, so it works without JavaScript. `defaultOpen` starts it expanded, and disclosures that share a `name` form an exclusive accordion (supported in current browsers; older ones let several stay open). `variant="card"` gives it the muted card surface.

```tsx
import { Card, Disclosure } from "@josefinaestevez/ui";

<Card as="article" eyebrow="Strong" title="Saturn square natal Sun">
  <p className="text-sm text-arcana-mist">A period of testing structures.</p>
  <Disclosure summary="Terms in this card" className="mt-4">
    <dl>…</dl>
  </Disclosure>
</Card>
```

To make a whole card a link, style the link with `cardVariants`: `<Link href="/journal" className={cardVariants({ className: "focus-ring block hover:border-arcana-accent/30" })}>`.

### Overriding styles

Every component merges its `className` with [tailwind-merge](https://github.com/dcastil/tailwind-merge), so a utility you pass replaces the conflicting base one: `<Card className="p-0">` drops the card's `p-5`, and `<Button className="px-4">` drops `px-6`. The same applies to a `className` passed to `buttonVariants` and `cardVariants`. Overrides are per breakpoint and state: `<Card className="p-0">` keeps `sm:p-6`, so pass `p-0 sm:p-0` to remove the padding at every size, and a text colour doesn't replace a `hover:` colour (pass `hover:` too). No `!` (important) modifier is needed. One exception: an active `NavLink` keeps its accent colour over a text colour in `className`; restyle it with `aria-[current=page]:` utilities.

`cn()` is the helper the components use (`clsx` plus tailwind-merge, configured for the `arcana-*` colours and the theme animations). Use it in the apps to compose classes the same way. It only knows the library's theme: if an app defines its own non-colour tokens such as `--text-hero` or `--shadow-glow`, `cn` takes `text-hero` for a text colour (so it would drop the component's colour, not its size). For those, build an app helper with tailwind-merge's `extendTailwindMerge` and list the tokens under `text` / `shadow`.

```tsx
import { cn } from "@josefinaestevez/ui";

<div className={cn("rounded-md px-6 py-3", isCompact && "px-4")} />
```

## Development

```sh
npm install
npm run storybook        # http://localhost:6006
npm test                 # unit tests: Vitest + Testing Library in jsdom
npm run test:stories     # every story in Chromium with axe, plus real-keyboard tests
npm run test:visual:docker  # screenshot of every story compared with the baselines (needs Docker)
npm run lint
npm run typecheck
npm run build            # dist/ with .d.ts, "use client" preserved
npm run build-storybook
npm run check:package    # pack, publint, attw, then build fixtures/next-app against the tarball
```

Storybook has a story per component plus an **Introduction/Tokens** page with the palette, typography and motion.

`npm run test:stories` runs every story as a test in headless Chromium (Storybook's Vitest addon, Vitest browser mode with Playwright) with the real theme and fonts. A story fails if it throws, if its `play` function fails, or if axe (the a11y addon) reports any violation, colour contrast included. The Storybook **Accessibility** panel shows the same results. The tests in `src/test/browser/` run in the same browser and press real keys (the keyboard flows of `Header`, `Disclosure` and `LanguageSwitcher`). The first run needs the browser: `npx playwright install chromium`. If a story has to break a rule, disable only that rule for that story (`parameters: { a11y: { config: { rules: [{ id: "…", enabled: false }] } } }`) with a comment linking the follow-up issue.

### Visual regression tests

`src/test/visual/stories.test.tsx` takes a screenshot of every story (the **Introduction/Tokens** pages included) with Vitest browser mode's `toMatchScreenshot` and compares it with a baseline in `src/test/visual/__screenshots__/`. No external service is involved: the baselines are PNGs in the repo. Stories render without their `play` function at a fixed 800×600 viewport (or the story's own viewport global, like Header's narrow screens), with every font face loaded and animations stopped (finite ones finished, infinite ones reset). Stories tagged `motion` (`Spinner`, **Tokens/Motion**) also get a frame of their animations frozen at 300 ms, once normally and once with `prefers-reduced-motion: reduce`.

Fonts render differently on each OS, so the committed baselines are Linux renders made in the official Playwright Docker image, and CI's `visual` job runs in that same image. Any difference fails the PR.

- **Run them like CI** (any OS, needs Docker): `npm run test:visual:docker`. The image tag follows the `playwright` version in `package-lock.json`; when upgrading Playwright, update the `visual` job's image in `.github/workflows/ci.yml` too.
- **Run them natively**: `npm run test:visual`. On macOS this compares against `*-darwin.png` screenshots made on your first run (git-ignored), which is useful to check your own change before and after, not against the baselines.
- **Update the baselines after an intended change**, either way:
  - locally: `npm run test:visual:docker -- --update`, or
  - from CI: when the `visual` job fails, it uploads `visual-diffs` (reference, actual and diff image of each failed screenshot) and `visual-baselines` (every baseline regenerated). Check the diffs, then:
    ```sh
    find src/test/visual/__screenshots__ -name '*-linux.png' -delete
    gh run download <run-id> -n visual-baselines -D src/test/visual/__screenshots__
    ```
  Commit the changed PNGs in the PR. **Reviewers approve a visual change by reviewing those images in the PR diff** (GitHub shows a side-by-side, swipe and onion-skin view); CI stays red until they are committed.

A new story needs no extra code: its baseline is missing, so the `visual` job fails until you add it the same way. Tag a story (or a whole component's meta) with `tags: ["motion"]` to add the animation frames.

## Releasing

Releases are automated with [Changesets](https://changesets.dev) and `.github/workflows/release.yml`:

1. In each PR that changes the package, run `npm run changeset`, pick patch, minor or major, and describe the change. Commit the generated file in `.changeset/`.
2. When changesets reach `main`, the Release workflow opens (or updates) a **Version Packages** PR that bumps the version in `package.json` and writes `CHANGELOG.md`.
3. Merging that PR runs the workflow again: it publishes the new version to npm, tags it and creates a GitHub release.

Publishing uses npm [trusted publishing](https://docs.npmjs.com/trusted-publishers) from GitHub Actions, so no npm token is stored in the repo. The repo is private, so the published package has no provenance attestation (npm only generates those for public repos); the package itself is public on npm. The trusted publisher is configured on npmjs.com under the package's settings (repository `josefinaestevez/ui`, workflow `release.yml`, no environment, only the `npm publish` permission). Opening the Version Packages PR needs **Settings → Actions → General → Workflow permissions → Allow GitHub Actions to create and approve pull requests** turned on.

The workflow uses `changesets/action` v2, which needs Changesets CLI v3: it reads the published packages from the `CHANGESETS_OUTPUT` file to push the `vX.Y.Z` tag and create the release, so a custom `publish-script` must pass that variable through to `changeset publish` (`npm run release` does).

The Version Packages PR is opened with the workflow's own token, so GitHub doesn't run CI on it; the Release workflow runs lint, typecheck, unit tests, story tests and `npm run check:package` before publishing instead, so a broken package is never published.

`npm run check:package` packs the package with `npm pack`, lints the tarball with [publint](https://publint.dev) and [Are the Types Wrong?](https://arethetypeswrong.github.io) (`--profile esm-only`, since the package is ESM-only and CommonJS `require` is not supported), then installs it into a temporary copy of `fixtures/next-app`, a minimal Next.js + Tailwind 4 app that imports the components, `theme.css` and `fonts.css`, and type-checks and builds it. It fails on a missing entry point, CSS file or type declaration, a lost `"use client"` directive, or if the `arcana-*` utilities are missing from the compiled CSS.

## Consistency

Veyra and Phase both depend on this package. Changes to tokens or component styles here are the way to change the shared look; avoid overriding them in an app, so the two stay identical.

## License

MIT © 2026 Josefina Estevez
