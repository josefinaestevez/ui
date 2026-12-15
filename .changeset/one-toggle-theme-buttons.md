---
"@josefinaestevez/ui": minor
---

`Disclosure`'s default `inline` variant is now a small accent toggle as wide as its text, with the chevron after the label (it was a full-width row with the chevron at the far end); `card` is unchanged. Use `inline` for toggles under a paragraph or in a list row and `card` for sections, so an app has one expand/collapse style of each kind.

A `Button` (or `buttonVariants`) without a `shape` now takes its corners from the new `--radius-button` theme token (6px by default, as before), so an app sets its button shape once in its `@theme`, e.g. `--radius-button: 9999px` for pills. `shape="rounded"` and `shape="pill"` still override it, and the `rounded-button` utility gives other controls the same corners.

`HeaderNavItem` takes `menuOnly`: the item shows only below `sm` (in the menu, with `menuLabel`), for links such as Glossary or Feedback that wider screens show in the footer.
