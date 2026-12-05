---
"@josefinaestevez/ui": minor
---

**Breaking:** remove the "More by Josefina" list from `Footer`: the `MORE_BY_JOSEFINA` export and the `moreBy` and `moreByLabel` props are gone. Neither Veyra nor Phase used them. (Released as a minor because the package is below 1.0.)

**For app maintainers:** if an app imports `MORE_BY_JOSEFINA` or passes `moreBy` or `moreByLabel` to `Footer`, remove them; TypeScript reports both after upgrading. To keep such a list, render it in the `Footer`'s children as a labelled `<nav>` with plain `<a>` elements (`links` go through `linkComponent`, which may not handle external URLs).
