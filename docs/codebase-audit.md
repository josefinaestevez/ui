# Codebase audit: `@josefinaestevez/ui` v0.1.0

2026-12-05, commit `2f97c89` (source is the same as `origin/main`; the branch adds commands and docs). Analysis only.

## 1. Snapshot

React 19, TypeScript (strict, `noUncheckedIndexedAccess`), Tailwind 4 theme, `cva` + `clsx`, tsup, Vitest, Storybook 10, Changesets. Eight components of 30–75 lines each, plus the theme. Lint, type check, 47 tests and build pass. `npm audit`: 0 in production dependencies, 2 moderate in dev.

The package is small, readable and well documented. Its weak spot is the contract with the apps: they can't reliably restyle components, and both had to work around that.

An interviewer would notice:

- 👍 Deliberate component APIs: injectable `linkComponent`, typed `linkProps`, a loading button that keeps focus.
- 👍 Real release engineering: Changesets, npm trusted publishing, SHA-pinned release actions.
- 👎 `className` overrides that silently do nothing (U1).

## 2. Findings

| ID  | Area                       | Finding                                                                            | Location                                                                            | Severity | Effort |
| --- | -------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | -------- | ------ |
| U1  | Correctness                | `className` overrides can silently lose to base classes                            | `Button.tsx:65`, `Card.tsx:56`, others                                              | High     | S      |
| U2  | Responsive                 | `Header` has no small-screen behaviour                                             | `Header.tsx:39-68`                                                                  | High     | M      |
| U3  | Accessibility              | Language buttons' accessible name omits the visible text                           | `LanguageSwitcher.tsx:36-47`                                                        | Med      | S      |
| U4  | Accessibility              | Small touch targets                                                                | `NavLink.tsx:25`, `Disclosure.tsx:9,53`, `Footer.tsx:27`, `LanguageSwitcher.tsx:43` | Med      | S      |
| U5  | Accessibility              | Animations ignore reduced motion unless each app opts out                          | `Spinner.tsx:22`, `theme.css:9-11`                                                  | Med      | S      |
| U6  | Design tokens              | No accessible muted-text token                                                     | `theme.css`, `Tokens.stories.tsx:28,49`                                             | Med      | M      |
| U7  | Architecture               | Dialog and text field are missing, so each app rebuilds them                       | `src/components/`                                                                   | Med      | L      |
| U8  | Dead code                  | `MORE_BY_JOSEFINA` and `moreBy` are used by neither app                            | `Footer.tsx:10-14,49-62`                                                            | Med      | S      |
| U9  | Accessibility, duplication | Focus ring repeated per component and missing on the brand link                    | `Header.tsx:49` and five others                                                     | Low      | S      |
| U10 | Tokens                     | `danger` uses hard-coded reds, against `CLAUDE.md`                                 | `Button.tsx:13`                                                                     | Low      | S      |
| U11 | Correctness                | `aria-disabled` without `isLoading` still allows keyboard activation               | `Button.tsx:62-64`                                                                  | Low      | S      |
| U12 | Docs                       | README and AUDIT are partly out of date; nothing visual to show                    | `README.md`, `AUDIT.md`                                                             | Low      | S      |
| U13 | CI                         | CI actions unpinned (release ones are pinned); `npm@11` floating; 2 dev advisories | `ci.yml:19-20`, `release.yml:29`                                                    | Low      | S      |

## 3. Details

### U1. Overrides silently lose

`clsx` only concatenates, so Tailwind's stylesheet order decides. Compiling with Tailwind 4.3.5 emits `.p-0` before `.p-5`, and `.px-4` before `.px-6`. So `<Card className="p-0">` keeps `p-5`, and `<Button className="px-4">` keeps `px-6`. Phase writes `<Card className="p-0 sm:p-0">` (`JournalView.tsx:117`) and `p-4 sm:p-4` (`MyDataView.tsx:99`), which by this ordering have no effect; it uses `size={null}` in `PlaceSearch.tsx`; Veyra uses `p-3!` and arbitrary selectors.

```ts
// src/cn.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

// Card.tsx
className={cn(cardVariants({ variant }), className)}
```

This adds a dependency, which is justified: overriding is part of the public API. `buttonVariants` and `cardVariants` called with `className` need the same wrapper. Add a test that `p-0` removes `p-5`. Check both apps visually after upgrading, because overrides that did nothing will start working.

### U2. Header on phones

One non-wrapping row with `gap-6` and `px-6`. Phase's QA saw "Birth chart" break onto two lines at 375 px when signed in (phase#38); Veyra patches it with `max-sm:[&>div]:gap-3 max-sm:[&_ul]:gap-3`, which depends on internal markup.

```tsx
"... gap-3 px-4 py-4 sm:gap-6 sm:px-6"          // header
<div className="flex items-center gap-3 sm:gap-6">  // and the <ul>
"whitespace-nowrap ..."                           // NavLink
```

Add a 320 px story with three items and an action. Very long navs may later need a menu; don't build that yet.

### U3. Language button names

Visible "EN", name "English": axe reports `label-content-name-mismatch` on every page of both apps, and voice-control users can't say what they see.

```tsx
aria-label={`${short} – ${name}`}
```

Tests that query by the exact name need updating.

### U4. Touch targets

Phase's QA measured 15 px header links, 16 px language buttons and 20 px disclosure summaries. Pad the interactive element, not its wrapper: in the `card` disclosure the padding is on `<details>`, so only the text row is clickable.

```ts
// NavLink, Footer links, language buttons
"inline-flex min-h-11 items-center"
// Disclosure: move px-5 py-4 from the card variant onto <summary> and the content
```

### U5. Reduced motion

The README asks consumers to add `motion-reduce:animate-none`; Phase does, per use. Make safe the default.

```tsx
className={clsx("motion-safe:animate-spin", className)}
```

For `float-down` and `pulse-glow`, disable them in a `prefers-reduced-motion: reduce` block in `theme.css`. A static spinner is acceptable because apps announce loading in text.

### U6. Muted text

The apps dim `mist` with opacity (`/30` to `/60`) and fail AA: 1.69:1 in Phase (phase#37), 2.11:1 in Veyra (veyra#28). The token story does the same with `/60`. Add a documented `--color-arcana-muted` that passes 4.5:1 on ink, state that text must not go below it, and use it in the stories.

### U7. Missing primitives

Veyra's sign-in window has no dialog semantics or Escape (veyra#27); Phase builds its own `<dialog>` twice and repeats long input class strings across several files. Add `Dialog` (on native `<dialog>`, as Phase does) and `TextField` (label, hint, error with `aria-describedby`). This also supports the shared-auth work in veyra#7. Do them one at a time.

### U8. Unused "More by Josefina"

Both apps removed it (phase#13, veyra#12), and it puts personal portfolio data in a design system. Remove the constant, `moreBy`, `moreByLabel`, their tests, stories and the README example. It is a breaking change: release as a minor while below 1.0.

### U9. Focus ring

```ts
export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arcana-accent/60";
```

Use it everywhere, including the brand link, which currently relies on the browser default.

### U10. Danger colour

Add `--color-arcana-danger` to the theme and use `border-arcana-danger/40 text-arcana-danger`.

### U11. `aria-disabled`

```tsx
const inert = isLoading || props["aria-disabled"] === true || props["aria-disabled"] === "true";
onClick={inert ? blockWhileLoading : onClick}   // rename to blockActivation
```

### U12. Docs

Drop the "Migrating an app" section (both apps have migrated) and AUDIT's resolved "Open decisions"; correct "Phase has neither". Add a screenshot of the components and, ideally, a hosted Storybook link.

### U13. CI hygiene

Pin the CI actions as the release workflow does, pin an exact npm version, run `npm audit fix`.

## 4. Quick wins

1. U1 · 2. U3 · 3. U5 · 4. U9 · 5. U4 · 6. U8

## 5. Strengths

- No app logic in components; `linkComponent` keeps the package free of Next.js.
- `Button` loading state stays focusable and blocks form submission, with tests for it.
- Native `<details>` for `Disclosure`; works without JavaScript and in Server Components.
- `Card` labels landmarks from the title without overriding a caller's label.
- Unbundled ESM build keeps `"use client"`; clean `exports` map.
- `AUDIT.md` explains each reconciliation decision: good interview material.
- Testing gaps are already tracked (#10–#13), so they aren't repeated here.

## GitHub issues

#14 U1 · #15 U2, U4 · #16 U3, U5, U9, U11 · #17 U6, U10 · #18 U7 · #19 U8, U12, U13

## 6. Proposed plan

| Batch                     | Findings        | Release                 |
| ------------------------- | --------------- | ----------------------- |
| 1. Overridable styles     | U1              | patch (check both apps) |
| 2. Accessibility defaults | U3, U5, U9, U11 | patch                   |
| 3. Mobile                 | U2, U4          | minor                   |
| 4. Tokens                 | U6, U10         | minor                   |
| 5. Cleanup                | U8, U12, U13    | minor                   |
| 6. New primitives         | U7              | minor, one per PR       |
