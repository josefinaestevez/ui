import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../utils/cn.js";
import { isPresent } from "../utils/isPresent.js";

export interface DividerProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Text in the middle of the line, e.g. "or" between sign-in options. Without it, a plain rule. */
  children?: ReactNode;
}

/**
 * A horizontal rule, optionally with a short label in the middle ("or"). Without a label it is an
 * `<hr>` (a separator to assistive tech); with one it is a line of text drawn between two rules, so
 * the label is read like any text (a `separator` would hide it). Works in Server Components.
 */
export function Divider({ children, className, ...props }: DividerProps) {
  if (!isPresent(children) || typeof children === "boolean") {
    return <hr {...props} className={cn("border-0 border-t border-accent/20", className)} />;
  }
  return (
    <div
      {...props}
      className={cn(
        "flex items-center gap-3 font-text text-xs text-text-secondary",
        "before:flex-1 before:border-t before:border-accent/20 after:flex-1 after:border-t after:border-accent/20",
        className
      )}
    >
      {children}
    </div>
  );
}
