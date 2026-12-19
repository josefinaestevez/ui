---
"@josefinaestevez/ui": patch
---

`Header`'s phone menu closes when the window widens until the menu button is hidden, so it follows an app's own `--breakpoint-sm` (or anything else that hides the button) instead of assuming 40rem. `NotFound` no longer renders an empty paragraph for an empty `message` or `code`, and `ErrorState`'s title uses the same `arcana-title` style as `NotFound`'s (no visual change). `Dialog`, `Alert` and `Toast` share one close button internally (no visual change).
