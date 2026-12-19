"use client";

import { useEffect, useState, type ReactNode } from "react";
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
 * `ErrorState`. Render it in place of the content. Screen readers read a live region's changes,
 * not a region that arrives with its text, so the announcement goes in a `role="status"` region
 * that mounts empty and gets the label just after; the visible label and the spinner are hidden
 * from assistive tech. A Client Component that takes only serializable props, so Server Components
 * can render it.
 */
export function LoadingState({ label, size = 40, className }: LoadingStateProps) {
  const [announced, setAnnounced] = useState(false);
  useEffect(() => {
    // A task later, so the empty region is in the page (and the accessibility tree) first.
    const timer = setTimeout(() => setAnnounced(true));
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className={cn("flex flex-col items-center gap-4 py-16 text-center", className)}>
      <Spinner size={size} aria-hidden="true" className="text-accent" />
      <p aria-hidden="true" className="font-text text-sm text-text-muted">
        {label}
      </p>
      <span role="status" className="sr-only">
        {announced ? label : null}
      </span>
    </div>
  );
}
