/**
 * React keys for a list of links: the href, with `#2`, `#3`… added when an href repeats. Keeps
 * each link's identity (and focus) when the list changes, without colliding on shared hrefs.
 */
export function linkKeys(hrefs: readonly string[]): string[] {
  const seen = new Map<string, number>();
  return hrefs.map((href) => {
    const count = (seen.get(href) ?? 0) + 1;
    seen.set(href, count);
    return count === 1 ? href : `${href}#${count}`;
  });
}
