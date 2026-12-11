/**
 * Structured data for search engines: an `application/ld+json` block with `data` as JSON. Every
 * `<` is written as `<` (still the same JSON), so a value such as `"</script><script>…"`
 * from user content can't close the tag and inject markup. A JSON-LD block is data, not script,
 * so a nonce-based Content-Security-Policy doesn't apply to it. No client code: render it from
 * Server Components, in the page or the layout.
 */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}

/** `data` as JSON with `<` escaped, as `JsonLd` writes it. Not part of the public API. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * A schema.org `BreadcrumbList` from a trail of `[name, absolute URL]` pairs, in order from the
 * home page: `breadcrumbs([["Home", "https://example.com/"], ["Journal", "https://example.com/journal"]])`.
 */
export function breadcrumbs(trail: readonly (readonly [name: string, url: string])[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, item], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item,
    })),
  };
}
