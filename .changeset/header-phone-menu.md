---
"@josefinaestevez/ui": minor
---

`Header` takes an optional `menuLabel` (e.g. `"Menu"`, `"Menú"`). With it, below `sm` the nav collapses behind a 44px menu button at the end of the brand row instead of taking its own sideways-scrolling row, so a phone header stays one row tall and four or more links (or long translated labels) aren't cut off. The button opens the links as a list under the row, sets `aria-expanded` and `aria-controls`, and Escape (focus returns to the button), a click outside the header or a chosen link closes it. From `sm` up nothing changes, and without `menuLabel` the header is as before. `Header` still renders in Server Components: only the button is a client component.
