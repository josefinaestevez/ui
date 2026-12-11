/**
 * Structured data for search engines: an `application/ld+json` block with `data` as JSON. Every
 * `<` is written as `\u003c` (still the same JSON), so a value such as `"</script><script>…"`
 * from user content can't close the tag and inject markup. A JSON-LD block is data, not script,
 * so a nonce-based Content-Security-Policy doesn't apply to it. No client code: render it from
 * Server Components, in the page or the layout.
 */
export interface JsonLdProps {
  /** A JSON-LD object (or an array of them), e.g. from `breadcrumbs()`. */
  data: Record<string, unknown> | readonly Record<string, unknown>[];
}

export function JsonLd({ data }: JsonLdProps) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}

/** `data` as JSON with `<` escaped, as `JsonLd` writes it. Not part of the public API. */
export function serializeJsonLd(data: JsonLdProps["data"]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * A schema.org `BreadcrumbList` from a trail of `[name, absolute URL]` pairs, in order from the
 * home page: `breadcrumbs([["Home", "https://example.com/"], ["Journal", "https://example.com/journal"]])`.
 * Throws a `TypeError` for a URL that isn't absolute: search engines reject relative ones.
 */
export function breadcrumbs(trail: readonly (readonly [name: string, url: string])[]) {
  for (const [, url] of trail) {
    if (!URL.canParse(url)) throw new TypeError(`breadcrumbs() needs absolute URLs; got "${url}"`);
  }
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
