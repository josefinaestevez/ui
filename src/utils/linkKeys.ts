/**
 * React keys for a list of links: the href, with `#2`, `#3`… added when an href repeats (and
 * the number raised past any key already taken, e.g. by a real `/#2` link). Keeps each link's
 * identity (and focus) when the list changes, without colliding on shared hrefs.
 */
export function linkKeys(hrefs: readonly string[]): string[] {
  const used = new Set(hrefs);
  const seen = new Set<string>();
  return hrefs.map((href) => {
    if (!seen.has(href)) {
      seen.add(href);
      return href;
    }
    let n = 2;
    while (used.has(`${href}#${n}`)) n++;
    const key = `${href}#${n}`;
    used.add(key);
    return key;
  });
}
