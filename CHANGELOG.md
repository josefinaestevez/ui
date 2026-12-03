# @josefinaestevez/ui

## 0.1.0

### Minor Changes

- 4f732ac: Add `Card` (with `cardVariants`) and `Disclosure`, and a `shape` variant on `Button` and `buttonVariants` (`"rounded"` by default, `"pill"` for fully rounded). Both new components render in Server Components; `Disclosure` is built on native `<details>`/`<summary>` and works without JavaScript.
- 3f5bc70: Initial release: theme tokens, fonts, Button, Header, NavLink, LanguageSwitcher, Footer and Spinner.

  The accent colour token is `arcana-accent`. Apps migrating from their own `arcana-gold` token must rename those utilities (see the README).
