import { cn } from "../utils/cn.js";

export interface CloseButtonProps {
  /** The accessible name, e.g. "Close" or "Cerrar". */
  label: string;
  onClick: () => void;
  /** Placement, merged last (e.g. `absolute top-3 right-3` in `Dialog`). */
  className?: string;
}

/**
 * The 44px icon button that closes `Dialog`, `Alert` and `Toast`, kept in one place so they share
 * the target size, icon and focus style. Not part of the public API. No state, so `Alert` still
 * renders in Server Components.
 */
export function CloseButton({ label, onClick, className }: CloseButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-muted transition-colors hover:text-text focus-ring",
        className
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        width={16}
        height={16}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
      >
        <path d="m4 4 8 8m0-8-8 8" />
      </svg>
    </button>
  );
}
