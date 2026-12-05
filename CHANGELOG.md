# @josefinaestevez/ui

## 0.2.0

### Minor Changes

- d30885e: Accessibility defaults (#16):
  
  - `LanguageSwitcher`: buttons no longer use `aria-label`; the accessible name is the visible code followed by the language name in visually hidden text ("EN English"), fixing axe `label-content-name-mismatch`. Apps or tests that query the buttons by the full name only (e.g. `{ name: "English" }`) must update to `"EN English"`.
  - Reduced motion by default: under `prefers-reduced-motion: reduce`, elements with `animate-float-down` (the floating particles) are hidden, `animate-pulse-glow` stops, `animate-card-enter` fades in without moving, and `Spinner` pulses instead of rotating. Apps can drop their own `motion-reduce:animate-none` on these utilities.
  - New `focus-ring` utility in `theme.css`, used by every interactive component (now including the `Header` brand link). Apps can use it on their own links and controls. The ring is now the same everywhere: full accent with an ink offset (it was a softer `/60` ring without offset on nav, footer and language links).
  - `Button` with `aria-disabled` (without `isLoading`) now blocks clicks, keyboard activation and form submission while staying focusable. `Button` is now marked `"use client"` so it can attach that handler, and still renders from Server Components (including `<Button type="submit" aria-disabled>`); `buttonVariants` moved to its own module without the directive, so it stays callable from Server Components, with the same import from `@josefinaestevez/ui`. `Spinner` adds `motion-reduce:animate-pulse`; a plain `animate-*` className still replaces the spin, and a `motion-reduce:` one replaces the pulse. Only the click and submit are cancelled; other handlers passed to an `aria-disabled` Button (e.g. `onKeyDown`) still run.
  - `LanguageSwitcher` buttons are spaced with `gap-2` (was `gap-1`) and the Header nav list padding is `p-1` (was `p-0.5`), so the focus ring isn't covered or clipped. When a language `name` starts with its `label` (e.g. "English" / "English (US)"), the name isn't repeated.
- d6f35c6: A `className` now overrides the component's conflicting base classes. Components merge classes with tailwind-merge instead of only concatenating them, so `<Card className="p-0">` removes `p-5` and `<Button className="px-4">` removes `px-6`. The same applies to a `className` passed to `buttonVariants` and `cardVariants`. A new `cn()` helper (`clsx` + tailwind-merge, configured for the `arcana-*` colours and theme animations) is exported for apps to compose classes the same way.
  
  **For app maintainers:** overrides that used to do nothing will now apply, so check the app visually after upgrading. Overrides are per breakpoint (`p-0` does not remove `sm:p-6`; use `p-0 sm:p-0`). Workarounds such as `!` modifiers (`p-3!`) or `size={null}` can be replaced by a plain `className`.
- fb195ba: Add `arcana-muted` (`#8f877e`) and `arcana-danger` (`#f87171`) colour tokens, both WCAG AA on ink and card surfaces. Use `text-arcana-muted` instead of fading `mist` with opacity. `Button`'s `danger` variant now uses `arcana-danger` instead of hard-coded Tailwind reds; its border and hover tint move from `red-500` to the token's `red-400` shade, so they are slightly lighter. `NavLink`, `LanguageSwitcher` and `Footer` use `arcana-muted` for their inactive text (previously `mist/80`, a near-identical shade).
- 4898a70: `Header` fits phones: below the `sm` breakpoint the brand and actions share the first row and the nav gets its own full-width row under them, with tighter padding and gaps. Nav labels no longer wrap, and three items plus an action fit at 320px without horizontal page scroll (the nav scrolls sideways only as a last resort, for very long labels). The actions are wrapped in a non-shrinking container.
  
  Touch targets are now at least 44px tall: `NavLink`, `Footer` links, `LanguageSwitcher` buttons (also 44px wide) and `Disclosure` summaries. In `Disclosure variant="card"` the padding moved from `<details>` to the summary and the content, so the whole summary row toggles it.
  
  **For app maintainers:** with nav items, the header is about 105px tall below `sm` (61px from `sm` up; 57px without nav items). If the brand and actions together are wider than the phone's first row (about 288px at 320px), the actions wrap too and the header grows; keep phone actions compact. A `fixed` header needs a matching content offset on small screens, e.g. `pt-28 sm:pt-16`. Overrides that targeted the Header's internals (like Veyra's `max-sm:[&>div]:gap-3 max-sm:[&_ul]:gap-3`) are no longer needed; remove them. Other things to check after upgrading:
  
  - The Header's spacing now has `sm:` values (`px-4 sm:px-6`, `gap-x-3 sm:gap-x-6`), so an unprefixed override such as `className="px-8"` only applies below `sm`; pass both (`px-8 sm:px-8`). The brand is pushed left with `mr-auto` instead of `justify-between`, so a `justify-*` override on the Header no longer moves it, and a `[&>div]` selector now targets the actions container.
  - `Footer` padding changed from `py-4` to `py-2`: a one-row footer grows from about 49px to 60px (its content row is at least 44px tall), and when it wraps on phones each row is 44px tall (no extra row gap). Check content offsets for a `fixed` footer.
  - `Disclosure variant="card"`'s padding is no longer on `<details>`, so a padding `className` (e.g. `p-3`) adds to the inner `px-5 py-4` instead of replacing it. Inline disclosures are a little taller (44px summary).

## 0.1.0

### Minor Changes

- 4f732ac: Add `Card` (with `cardVariants`) and `Disclosure`, and a `shape` variant on `Button` and `buttonVariants` (`"rounded"` by default, `"pill"` for fully rounded). Both new components render in Server Components; `Disclosure` is built on native `<details>`/`<summary>` and works without JavaScript.
- 3f5bc70: Initial release: theme tokens, fonts, Button, Header, NavLink, LanguageSwitcher, Footer and Spinner.

  The accent colour token is `arcana-accent`. Apps migrating from their own `arcana-gold` token must rename those utilities (see the README).
