# Codebase audit: `@josefinaestevez/ui` v0.12.0

2026-12-19, `main` at `03d891d`. Analysis only. Replaces the 2026-12-07 report (v0.4.0), whose six findings are all fixed (see [Since the last audits](#since-the-last-audits)). Also compared against the extraction audit in #58 and against how `phase@2ec97e1` and `veyra@bb3cbeb` use the package today.

## 1. Snapshot

React 19, TypeScript 6 (strict), Tailwind CSS 4 theme with colour and font roles, `cva` + `cn()`, tsup (unbundled ESM), Storybook 11, Vitest in four projects (jsdom, stories with axe, real-key browser tests, screenshots), Changesets with npm trusted publishing and a hosted Storybook. 19 components (up from 11), 298 unit tests at 99.1% statements / 97.6% branches / 100% lines. Lint, typecheck, `format:check`, build and `check:package` pass; `npm audit`: 0 vulnerabilities. CI, Release and Storybook are green on `03d891d`. Story and visual tests weren't run here (they need Chromium and Docker); CI runs them.

The code itself is in very good shape: the eight new components (`Alert`, `ConfirmDialog`, `ErrorState`, `JsonLd`, `SegmentedControl`, `TextAreaField`, `Toast`, the phone menu in `Header`) have the same care as `Dialog` (focus return, Strict Mode and `<Activity>`, reduced motion, live regions, Server Component boundaries). The findings are almost all about the package's relationship with its apps: a deprecation that was promised for 0.8.0 and is still shipping in 0.12.0, Veyra six minor versions behind, and four components extracted for the apps that neither app uses yet.

An interviewer would notice:

- 👍 Accessibility as engineering: live regions mounted ahead of time, WCAG 2.2.1 pause in `Toast`, 44px targets everywhere, contrast checked by a test.
- 👍 Release engineering: packed-tarball check against a real Next.js app, `--ignore-scripts` next to the publish token, a separate Pages job, a stale-run gate.
- 👎 A documented promise not kept: "removed in 0.8.0" is still in `theme.css`, `cn.ts`, the README and `CLAUDE.md` five releases later (F1).

## 2. Findings

| ID  | Area          | Finding                                                                                             | Location                                              | Severity | Effort |
| --- | ------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | -------- | ------ |
| F1  | API           | The `arcana-*`, `font-serif` and `font-sans` aliases, "removed in 0.8.0", still ship in 0.12.0      | `theme.css:21,50`, `cn.ts:14-15`, README, CLAUDE.md   | Med      | S      |
| F2  | Compatibility | Veyra is on `^0.6.0` (six minors behind) with 495 uses of the deprecated names                      | `veyra/package.json`, `veyra/src/**`                  | Med      | M      |
| F3  | Adoption      | `ConfirmDialog`, `ErrorState`, `TextAreaField` and `JsonLd` have no consumer; Phase keeps copies    | `phase/components/ConfirmDialog.tsx`, `JsonLd.tsx`, … | Med      | M      |
| F4  | Docs          | README says both apps are on `^0.6.0`; `AUDIT.md` documents tokens by their deprecated names        | `README.md:49`, `AUDIT.md`                            | Low      | S      |
| F5  | API           | `arcana-title` and `arcana-eyebrow` keep the palette's name while everything else is by role        | `theme.css:156-162`                                   | Low      | S      |
| F6  | Duplication   | The 44px close button (icon and classes) is copied in `Dialog`, `Alert` and `Toast`                 | `Dialog.tsx:254`, `Alert.tsx:94`, `Toast.tsx:163`     | Low      | S      |
| F7  | Consistency   | `NotFound` and `ErrorState` spell the title differently; `NotFound` renders an empty `<p>` for `""` | `NotFound.tsx:43-44`, `ErrorState.tsx:48`             | Low      | S      |
| F8  | Correctness   | `HeaderMenuButton` hard-codes `sm` as `40rem`; an app that moves `--breakpoint-sm` desyncs it       | `HeaderMenuButton.tsx:46`                             | Low      | S      |

## 3. Details

### F1. Overdue deprecation

0.7.0's changelog says the aliases "will be removed in 0.8.0", and `theme.css`, the `cn.ts` comment, `src/test/theme-tokens.test.ts`, the README ("Moving off the deprecated names") and `CLAUDE.md` ("kept for the apps until 0.8.0") all repeat it. 0.8.0 to 0.12.0 shipped without removing them, so every one of those statements is now false. Removing them today would break Veyra (F2), so the honest fix is to re-date the deprecation first, then remove it once Veyra has migrated:

```css
/* @deprecated since 0.7.0, removed in the first release after Veyra moves to the role names (#NN) */
```

Pick a concrete target (e.g. 0.14.0, or "1.0.0") and put the same words in all five places. When it is removed, `CLAUDE.md` already lists the steps (including `--default-font-family: --theme(--font-text)`).

### F2. Veyra behind

`"@josefinaestevez/ui": "^0.6.0"` stops at 0.6.x, so Veyra has none of the role tokens, `Toast`, the phone `Header` menu, `--radius-button` or the compact `LanguageSwitcher`, and 495 class names that the removal in F1 would leave unstyled with no build error. The upgrade is mechanical: bump to `^0.12.0`, run the README's `perl` rename, check the `@theme` block (Veyra sets its palette on the deprecated `--color-arcana-*` variables, the 0.7.0 caveat, which the rename also fixes), and review the 0.9.0 `Disclosure` change, the only visual default that moved. Work in the Veyra repo; it unblocks F1.

### F3. Extracted components without consumers

#58 extracted nine pieces "so each app deletes its copy"; the `ui` side shipped in 0.6.0 (#98–#102), but the app follow-ups didn't all happen:

| Component                   | Phase (0.12.0)                                             | Veyra (0.6.0)                           |
| --------------------------- | ---------------------------------------------------------- | --------------------------------------- |
| `ConfirmDialog`             | own `components/ConfirmDialog.tsx` (on `Dialog`), 2 uses   | inline confirm in `DeleteReadingButton` |
| `ErrorState`                | own layout in `app/error.tsx`                              | own `ErrorContent.tsx`                  |
| `TextAreaField`             | raw `<textarea>` in `FeedbackView.tsx:105`                 | raw textareas                           |
| `JsonLd` / `breadcrumbs`    | own `components/JsonLd.tsx`, 6 pages                       | own `JsonLd.tsx`                        |
| `Alert`, `SegmentedControl` | adopted (16 and 2 imports)                                 | not adopted                             |
| `Button` touch target       | adopted, but 7 `Button`s still pass a redundant `min-h-11` | free with 0.6.0                         |

A component with no consumer has no real-world check of its API, and the copies can drift (Phase's `JsonLd` takes `object` and has no `breadcrumbs`). Open one adoption issue per app; for Phase it is a small PR. If an app has a reason to keep its own version, that's an API gap worth recording in `ui`.

### F4. Stale docs

`README.md:49`: "Veyra and Phase both consume the package (`^0.6.0` as of December 2026)". Phase is on `^0.12.0`. Better to state each app's range or drop the version, since it goes stale every release. `AUDIT.md`'s token and contrast tables use `arcana-parchment`, `arcana-muted`… with no note; add one line saying the roles replaced them in 0.7.0 (the table is a record of the original audit, so renaming in place would also be fine). `/readme` can do both.

### F5. `arcana-title` / `arcana-eyebrow`

The README says these "are not deprecated", but they are now the only public names that still carry the default palette's name, so Phase (branded Marea, with its own palette) writes `arcana-title`. Adding role-style names (`title-display`, `eyebrow`, or `ui-title` / `ui-eyebrow`; avoid `text-*`, which tailwind-merge reads as a colour) and deprecating the old ones in the same release as F1's removal means each app renames once. Optional; worth it only if the package is meant to look brand-neutral.

### F6. Close button copied three times

`Dialog`, `Alert` and `Toast` each render the same button: `flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-muted transition-colors hover:text-text focus-ring` plus the same 16px X path. A private `src/components/CloseButton.tsx` (not exported) keeps the target size, icon and focus style in one place:

```tsx
export function CloseButton({ label, onClick, className }: { label: string; onClick: () => void; className?: string }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={cn(closeButtonClass, className)}>
      <XIcon />
    </button>
  );
}
```

No visual change, so the baselines stay as they are.

### F7. `NotFound` vs `ErrorState`

They are meant to look alike, but the heading is `arcana-title sm:text-4xl` in `NotFound` and `font-display text-3xl text-text sm:text-4xl` in `ErrorState` (same output today, two spellings to keep in step). `NotFound` also checks `message != null && message !== false` and `children != null`, so `message=""` renders an empty `<p>` with its gap, where every other component uses `isPresent()`. Use `arcana-title` and `isPresent` in both.

### F8. Hard-coded breakpoint

`HeaderMenuButton` closes the menu when `(width >= 40rem)` matches, which is Tailwind's default `sm`, while the CSS uses `sm:`. An app that sets `--breakpoint-sm` gets a range where the button is hidden but the menu state stays open (or the reverse). Either document that the header assumes the default `sm`, or close the menu when the button itself stops being rendered (e.g. a `ResizeObserver` on the button, closing when `offsetParent` becomes `null`), which follows whatever breakpoint the CSS uses.

## 4. Quick wins

1. F1 (re-date the deprecation in five places) · 2. F4 · 3. F7 · 4. F6. F2 and F3 are app work that this repo should track.

## 5. Security summary

| Point                          | Status | Note                                                                                                                                        |
| ------------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Secrets & config               | 🟢     | No secrets; npm trusted publishing (no token); nothing read from the environment                                                            |
| Dependencies & Actions         | 🟢     | `npm audit` 0 (also `--omit=dev`); exact pins; actions pinned by SHA; `npm ci --ignore-scripts` in every workflow; Dependabot cooldown      |
| Authentication & authorization | ➖     | By design: no auth or data logic in components                                                                                              |
| Untrusted input                | 🟢     | The one `dangerouslySetInnerHTML` (`JsonLd`) escapes `<`, with a test; `breadcrumbs()` rejects relative URLs; links render through React 19 |
| Browser hardening              | ➖     | A library: headers and CSP belong to the apps. No inline scripts besides JSON-LD (data, not script) and no `eval`                           |
| Errors & data exposure         | ➖     | No network, storage or logging                                                                                                              |

## 6. Strengths

- `Toast`: an always-mounted polite status region keyed per message (so the same message twice is announced twice), pause on hover and focus (mouse and pen only, since a tap never "leaves"), focus returned when it goes, and the `Dialog` inertness caveat documented.
- `Header` stays a Server Component: the only client code is the 44px menu button, which closes on Escape, outside click, focus leaving, link click, Back/Forward and widening.
- `TextAreaField`'s count follows uncontrolled resets, including React's reset after a `<form action>`, and is linked by `aria-describedby` rather than a noisy live region.
- `ConfirmDialog` starts focus on Cancel, keeps Cancel in the tab order while busy (`aria-disabled`), and refuses Escape and backdrop while the action runs.
- `Alert` puts the live role on the message only, so the action and close button aren't read as part of it, and keeps the region mounted when empty.
- Theming by role with a test (`theme-tokens.test.ts`) that keeps `cn()`'s tailwind-merge config in step with `theme.css`.
- Every previous finding was fixed with a test, and the package is verified as installed (tarball, publint, attw, `"use client"` survival, Next.js build).

## 7. Since the last audits

**Codebase audit of 2026-12-07 (v0.4.0):** all fixed. F1 install scripts and F2 Dependabot cooldown (#78), F3 theme token check, F4 link keys and F5 `Footer` link props (#80), F6 hosted Storybook (#81); the privileged release job was also split (#85).

**Extraction audit (#58):**

| #58 item                                               | Status                                                                                    |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| 1 `Button` touch target, 2 link variant, 8 text styles | Fixed in `ui` (#98). Phase adopted; 7 redundant `min-h-11` overrides left (F3)            |
| 3 `SegmentedControl`, 4 `TextAreaField`                | Shipped (#99). `SegmentedControl` used by Phase; `TextAreaField` by neither (F3)          |
| 5 `Alert`, 6 `ErrorState`                              | Shipped (#100). `Alert` used by Phase; `ErrorState` by neither (F3)                       |
| 7 `ConfirmDialog`, 9 `JsonLd`                          | Shipped (#101, #102). Neither app uses them; Phase keeps its own copies (F3)              |
| 10 `Spinner` with label, 12 checkbox row, 13 combobox  | Still one app each (Phase `LoadingSpinner`, `ProfileFields`, `PlaceSearch`): keep waiting |
| 11 labelled divider                                    | Not extracted; still in both sign-in forms. Fine to leave                                 |
| Both apps on the latest range                          | Phase `^0.12.0`; Veyra `^0.6.0` (F2)                                                      |

**New since then:** F1, F4–F8 (F1 and F5 come from the role tokens in 0.7.0, F8 from the phone menu in 0.8.0).

## 8. Proposed plan

| Batch                   | Findings         | Release                  |
| ----------------------- | ---------------- | ------------------------ |
| 1. Deprecation and docs | F1, F4           | none (docs and comments) |
| 2. Veyra upgrade        | F2               | Veyra PR                 |
| 3. Adopt in the apps    | F3               | one PR per app           |
| 4. Internal tidy-ups    | F6, F7, F8       | patch                    |
| 5. Remove the aliases   | F1 (removal), F5 | minor, after batch 2     |
