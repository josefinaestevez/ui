"use client";

import { Children, useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "../utils/cn.js";
import { isPresent } from "../utils/isPresent.js";
import { Button } from "./Button.js";
import { Dialog } from "./Dialog.js";

export interface ConfirmDialogProps {
  /** Whether it is shown. Default `true`, so it can also be rendered only while asking. */
  open?: boolean;
  /** The question, e.g. "Delete this reading?" (the dialog's name). */
  title: ReactNode;
  /** What happens if the reader confirms (the dialog's description). Can hold block elements, e.g. a list. */
  body?: ReactNode;
  /** The confirm button's text, e.g. "Delete". */
  confirmLabel: ReactNode;
  /** The cancel button's text, e.g. "Cancel" or "Cancelar". */
  cancelLabel: ReactNode;
  /**
   * While the confirmed action runs: the confirm button shows a spinner, and Cancel, Escape and the
   * backdrop do nothing. The parent closes the dialog (or shows an error) when the action ends.
   */
  busy?: boolean;
  /** Called by the confirm button. */
  onConfirm: () => void;
  /** Called by Cancel, Escape or a backdrop click, except while `busy`. */
  onCancel: () => void;
  /** `danger` (default) for destructive actions, `primary` for the rest. */
  tone?: "danger" | "primary";
  /** Extra content under the body, e.g. an `Alert` when the action failed. */
  children?: ReactNode;
  /** Classes for the dialog panel. */
  className?: string;
}

/**
 * Asks the reader to confirm an action, on `Dialog`: the question as its title, Cancel and the
 * confirm button. Focus starts on Cancel, the safe choice, and returns to the trigger on close.
 * It stays open while `busy`; the parent decides when to close it.
 */
export function ConfirmDialog({
  open = true,
  title,
  body,
  confirmLabel,
  cancelLabel,
  busy = false,
  onConfirm,
  onCancel,
  tone = "danger",
  children,
  className,
}: ConfirmDialogProps) {
  const bodyId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  // showModal() focuses the first control, which may be a link in `children`; Cancel is the safe
  // start. This effect runs after Dialog's (a child's effects run first), so after showModal().
  useEffect(() => {
    if (open) cancelRef.current?.focus();
  }, [open]);
  const hasBody = isPresent(body);
  const hasExtra = Children.toArray(children).some((child) => child !== "");
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // Escape and the backdrop cancel, except while the action runs: it can't be called back.
        if (!next && !busy) onCancel();
      }}
      showCloseButton={false}
      title={title}
      // The body goes in the scrolling content, not Dialog's `description` (which doesn't scroll),
      // so on a short screen a long body scrolls instead of squeezing out the buttons.
      aria-describedby={hasBody ? bodyId : undefined}
      // Long names without spaces (a saved profile's) still wrap. An arbitrary property, as
      // `wrap-anywhere` needs Tailwind 4.1 and the peer range starts at 4.0.
      className={cn("max-w-sm [overflow-wrap:anywhere]", className)}
    >
      {hasBody && (
        // -mt-1 uses the scroll area's p-1 (kept for focus rings), the most it can move up unclipped.
        <div id={bodyId} className="-mt-1 text-sm leading-relaxed text-text-secondary">
          {body}
        </div>
      )}
      {hasExtra && <div className={cn(hasBody && "mt-4")}>{children}</div>}
      <div className={cn("flex flex-wrap justify-end gap-2", (hasBody || hasExtra) && "mt-6")}>
        {/* aria-disabled, not disabled, while busy: the button keeps its place in the tab order. */}
        <Button ref={cancelRef} variant="ghost" size="sm" shape="pill" aria-disabled={busy} onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button variant={tone} size="sm" shape="pill" isLoading={busy} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
