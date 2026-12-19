---
"@josefinaestevez/ui": minor
---

Removes the names deprecated in 0.7.0 and renames the two text styles, so the package's public names are all by role (README, "Moving off the old names", has the renames and a one-line command):

- The `arcana-ink`, `-parchment`, `-mist`, `-muted`, `-accent` and `-danger` colours (classes and `--color-arcana-*` variables) are gone: use `surface`, `text`, `text-secondary`, `text-muted`, `accent` and `danger`. Tailwind skips a class it doesn't know, so a missed one renders unstyled without a build error.
- `font-serif` and `font-sans` no longer follow the theme (they are Tailwind's default stacks again): use `font-display` and `font-text`. The page's default font still follows `font-text`.
- `arcana-title` is now `display-title`, and `arcana-eyebrow` is now `eyebrow`.
