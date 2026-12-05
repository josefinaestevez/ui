---
"@josefinaestevez/ui": minor
---

Add `arcana-muted` (`#8f877e`) and `arcana-danger` (`#f87171`) colour tokens, both WCAG AA on ink and card surfaces. Use `text-arcana-muted` instead of fading `mist` with opacity. `Button`'s `danger` variant now uses `arcana-danger` instead of hard-coded Tailwind reds; its border and hover tint move from `red-500` to the token's `red-400` shade, so they are slightly lighter, and `NavLink`, `LanguageSwitcher` and `Footer` use `arcana-muted` for their inactive text (previously `mist/80`, a near-identical shade).
