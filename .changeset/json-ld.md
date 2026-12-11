---
"@josefinaestevez/ui": minor
---

New `JsonLd` for structured data: an `application/ld+json` script with `<` escaped, so values can't close the tag. No client code, so it renders in Server Components. `breadcrumbs()` builds a schema.org `BreadcrumbList` from `[name, absolute URL]` pairs and throws on a relative URL.
