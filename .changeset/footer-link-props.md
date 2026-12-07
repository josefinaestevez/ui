---
"@josefinaestevez/ui": minor
---

`Footer` links accept `linkProps`, passed to the link component and typed from `linkComponent`, as `Header` items do (e.g. `{ prefetch: false }` for `next/link`). `Footer` and `FooterLink` are now generic over the link component. `Header` and `Footer` no longer warn when two links share an `href`.
