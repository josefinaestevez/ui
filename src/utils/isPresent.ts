import type { ReactNode } from "react";

/**
 * Whether a slot has something to render: `""`, `false`, `null`, `undefined` and arrays of only
 * those (e.g. a validation library's `[]`) don't.
 */
export function isPresent(node: ReactNode): boolean {
  if (Array.isArray(node)) return node.some(isPresent);
  return node !== undefined && node !== null && node !== false && node !== "";
}
