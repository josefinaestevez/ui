import type { SVGAttributes } from "react";
import { cn } from "../utils/cn.js";

export interface SpinnerProps extends SVGAttributes<SVGSVGElement> {
  size?: number;
  label?: string;
}

/**
 * A labelled loading graphic. It is not a live region: to announce loading to screen
 * readers, update text in a persistent `role="status"` element owned by the app.
 */
export function Spinner({ size = 24, label = "Loading", className, ...props }: SpinnerProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label={label}
      className={cn("animate-spin", className)}
      {...props}
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeOpacity="0.25" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
