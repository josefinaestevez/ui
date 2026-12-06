---
"@josefinaestevez/ui": minor
---

New `NotFound` component (#39): presentational content for an app's 404 page. Props `title`, `message`, `code` (default `404`, decorative), `homeHref` (default `/`), `homeLabel`, `linkComponent` and `children` for extra links. Renders a single `h1` and the home link styled with `buttonVariants`; no `main`, so the app layout keeps the one landmark. Renders in Server Components.
