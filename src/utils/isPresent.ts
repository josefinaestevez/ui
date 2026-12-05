import type { ReactNode } from "react";

/** Whether a slot has something to render (`""`, `false`, `null` and `undefined` don't). */
export function isPresent(node: ReactNode) {
  return node !== undefined && node !== null && node !== false && node !== "";
}
