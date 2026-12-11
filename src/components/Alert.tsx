import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../utils/cn.js";
import { isPresent } from "../utils/isPresent.js";

type Tone = "danger" | "info";

type DismissProps =
  | {
      /** Shows a close button that calls this. Needs `dismissLabel`; may be `undefined` to hide the button. */
      onDismiss?: () => void;
      /** The close button's accessible name, e.g. "Dismiss" or "Cerrar". */
      dismissLabel: string;
    }
  | { onDismiss?: undefined; dismissLabel?: undefined };

export type AlertProps = Omit<HTMLAttributes<HTMLDivElement>, "role" | "children"> &
  DismissProps & {
    /** The message. When empty (`null`, `""`, `false`), the live region stays mounted and nothing shows. */
    children: ReactNode;
    /**
     * `danger` (default): an error, in a `role="alert"` region, announced at once. `info`: a
     * notice, in a `role="status"` region, announced when the reader is idle.
     */
    tone?: Tone;
    /**
     * `box` (default): bordered and tinted, for a notice that stands on its own. `inline`: the text
     * colour only, for an error line under a form or a section.
     */
    appearance?: "box" | "inline";
    /** An action next to the message, e.g. a Retry `Button`. */
    action?: ReactNode;
    /**
     * Id of the message element (the live region), without the action and close button: point a
     * field's `aria-describedby` here. `id` goes on the outer wrapper.
     */
    messageId?: string;
  };

const boxStyles: Record<Tone, string> = {
  danger: "border-arcana-danger/40 bg-arcana-danger/5",
  info: "border-arcana-accent/40 bg-arcana-accent/5",
};

const textStyles: Record<Tone, string> = {
  danger: "text-arcana-danger",
  info: "text-arcana-parchment",
};

/**
 * An inline message: an error (`tone="danger"`) or a notice (`tone="info"`), with an optional action
 * and close button. The live-region role is on the message only, so the action and close button
 * aren't read as part of it. A screen reader announces a live region when its content changes, so
 * render `Alert` when the error happens (or keep it mounted with empty children and set them later); an `Alert`
 * that is on the page from the first render is read as ordinary text. Has no client-side state, so
 * it renders in Server Components (pass `onDismiss` from a Client Component).
 */
export function Alert({
  children,
  tone = "danger",
  appearance = "box",
  action,
  onDismiss,
  dismissLabel,
  messageId,
  className,
  ...props
}: AlertProps) {
  // With no message the live region stays mounted (so a later message is announced) but nothing shows.
  const hasMessage = isPresent(children);
  const boxed = appearance === "box" && hasMessage;
  return (
    <div
      {...props}
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-2 font-sans text-sm",
        boxed && ["rounded-lg border px-4 py-2", boxStyles[tone]],
        className
      )}
    >
      <div
        id={messageId}
        role={tone === "danger" ? "alert" : "status"}
        className={cn("min-w-0 flex-1 leading-relaxed", boxed && "py-1", textStyles[tone])}
      >
        {children}
      </div>
      {hasMessage && isPresent(action) && <div className="flex shrink-0 items-center gap-2">{action}</div>}
      {hasMessage && onDismiss && dismissLabel && (
        <button
          type="button"
          aria-label={dismissLabel}
          onClick={onDismiss}
          className={cn(
            "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-arcana-muted transition-colors hover:text-arcana-parchment focus-ring",
            // Lines the icon up with the box's padding; inline there is no padding to absorb it.
            boxed && "-mr-2"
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
      )}
    </div>
  );
}
