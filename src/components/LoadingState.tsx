import type { ReactNode } from "react";
import { cn } from "../utils/cn.js";
import { Spinner } from "./Spinner.js";

export interface LoadingStateProps {
  /** What is loading, shown under the spinner and announced, e.g. "Calculating…". */
  label: ReactNode;
  /** The spinner's size in pixels (default 40). */
  size?: number;
  /** Classes for the wrapper, merged last (e.g. `py-8` for less room). */
  className?: string;
}

/**
 * A spinner with a visible label, for a page or section that is loading: the counterpart of
 * `ErrorState`. The wrapper is a `role="status"` live region, so the label is announced; the
 * spinner itself is hidden from assistive tech. Render it in place of the content, and keep it
 * mounted for as long as the loading lasts. Works in Server Components.
 */
export function LoadingState({ label, size = 40, className }: LoadingStateProps) {
  return (
    <div role="status" className={cn("flex flex-col items-center gap-4 py-16 text-center", className)}>
      <Spinner size={size} aria-hidden="true" className="text-accent" />
      <p className="font-text text-sm text-text-muted">{label}</p>
    </div>
  );
}
