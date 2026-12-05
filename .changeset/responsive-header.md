---
"@josefinaestevez/ui": minor
---

`Header` fits phones: below the `sm` breakpoint the brand and actions share the first row and the nav gets its own full-width row under them, with tighter padding and gaps. Nav labels no longer wrap, and three items plus an action fit at 320px without horizontal page scroll (the nav scrolls sideways only as a last resort, for very long labels). The actions are wrapped in a non-shrinking container.

Touch targets are now at least 44px tall: `NavLink`, `Footer` links, `LanguageSwitcher` buttons (also 44px wide) and `Disclosure` summaries. In `Disclosure variant="card"` the padding moved from `<details>` to the summary and the content, so the whole summary row toggles it.

**For app maintainers:** with nav items, the header is about 105px tall below `sm` (61px from `sm` up; 57px without nav items). If the brand and actions together are wider than the phone's first row (about 288px at 320px), the actions wrap too and the header grows; keep phone actions compact. A `fixed` header needs a matching content offset on small screens, e.g. `pt-28 sm:pt-16`. Overrides that targeted the Header's internals (like Veyra's `max-sm:[&>div]:gap-3 max-sm:[&_ul]:gap-3`) are no longer needed; remove them. Other things to check after upgrading:

- The Header's spacing now has `sm:` values (`px-4 sm:px-6`, `gap-x-3 sm:gap-x-6`), so an unprefixed override such as `className="px-8"` only applies below `sm`; pass both (`px-8 sm:px-8`). The brand is pushed left with `mr-auto` instead of `justify-between`, so a `justify-*` override on the Header no longer moves it, and a `[&>div]` selector now targets the actions container.
- `Footer` padding changed from `py-4` to `py-2`: a one-row footer grows from about 49px to 60px (its content row is at least 44px tall), and when it wraps on phones each row is 44px tall (no extra row gap). Check content offsets for a `fixed` footer.
- `Disclosure variant="card"`'s padding is no longer on `<details>`, so a padding `className` (e.g. `p-3`) adds to the inner `px-5 py-4` instead of replacing it. Inline disclosures are a little taller (44px summary).
