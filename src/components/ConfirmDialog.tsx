"use client";

import type { ReactNode } from "react";
import { cn } from "../utils/cn.js";
import { isPresent } from "../utils/isPresent.js";
import { Button } from "./Button.js";
import { Dialog } from "./Dialog.js";

export interface ConfirmDialogProps {
  /** Whether it is shown. Default `true`, so it can also be rendered only while asking. */
  open?: boolean;
  /** The question, e.g. "Delete this reading?" (the dialog's name). */
  title: ReactNode;
  /** What happens if the reader confirms (the dialog's description). */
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
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // Escape and the backdrop cancel, except while the action runs: it can't be called back.
        if (!next && !busy) onCancel();
      }}
      showCloseButton={false}
      title={title}
      description={body}
      // Long names without spaces (a saved profile's) still wrap.
      className={cn("max-w-sm wrap-anywhere", className)}
    >
      {children}
      <div className={cn("flex flex-wrap justify-end gap-2", isPresent(children) && "mt-4")}>
        {/* aria-disabled, not disabled, while busy: the button keeps its place in the tab order. */}
        <Button variant="ghost" size="sm" shape="pill" aria-disabled={busy} onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button variant={tone} size="sm" shape="pill" isLoading={busy} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
