---
"@josefinaestevez/ui": minor
---

`Header` fits phones: below the `sm` breakpoint the brand and actions share the first row and the nav gets its own full-width row under them, with tighter padding and gaps. Nav labels no longer wrap, and three items plus an action fit at 320px without horizontal page scroll (the nav scrolls sideways only as a last resort, for very long labels). The actions are wrapped in a non-shrinking container.

Touch targets are now at least 44px tall: `NavLink`, `Footer` links, `LanguageSwitcher` buttons (also 44px wide) and `Disclosure` summaries. In `Disclosure variant="card"` the padding moved from `<details>` to the summary and the content, so the whole summary row toggles it.

**For app maintainers:** with nav items, the header is about 105px tall below `sm` (61px from `sm` up). A `fixed` header needs a matching content offset on small screens, e.g. `pt-28 sm:pt-16`. Overrides that targeted the Header's internals (like Veyra's `max-sm:[&>div]:gap-3 max-sm:[&_ul]:gap-3`) are no longer needed; remove them. `Footer` padding changed from `py-4` to `py-2` to keep its height close to before with the taller links, and inline disclosures are a little taller.
