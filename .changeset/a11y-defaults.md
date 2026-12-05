---
"@josefinaestevez/ui": minor
---

Accessibility defaults (#16):

- `LanguageSwitcher`: buttons no longer use `aria-label`; the accessible name is the visible code followed by the language name in visually hidden text ("EN English"), fixing axe `label-content-name-mismatch`. Apps or tests that query the buttons by the full name only (e.g. `{ name: "English" }`) must update to `"EN English"`.
- Reduced motion by default: under `prefers-reduced-motion: reduce`, `animate-float-down` and `animate-pulse-glow` stop, `animate-card-enter` fades in without moving, and `Spinner` pulses instead of rotating. Apps can drop their own `motion-reduce:animate-none` on these utilities.
- New `focus-ring` utility in `theme.css`, used by every interactive component (now including the `Header` brand link). Apps can use it on their own links and controls. The ring is now the same everywhere: full accent with an ink offset (it was a softer `/60` ring without offset on nav, footer and language links).
- `Button` with `aria-disabled` (without `isLoading`) now blocks clicks, keyboard activation and form submission while staying focusable. `Button` is now marked `"use client"` so it can attach that handler, and still renders from Server Components (including `<Button type="submit" aria-disabled>`); `buttonVariants` moved to its own module without the directive, so it stays callable from Server Components, with the same import from `@josefinaestevez/ui`. `Spinner` now uses `motion-safe:animate-spin` instead of `animate-spin`, so override its animation with `motion-safe:`/`motion-reduce:` prefixed classes.
- `LanguageSwitcher` buttons are spaced with `gap-2` (was `gap-1`) so the focus ring doesn't cover the separator.
