"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useReducer,
  useRef,
  type DialogHTMLAttributes,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { cn } from "../utils/cn.js";

export interface DialogProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, "open" | "title"> {
  /** Whether the dialog is shown (as a modal, with `showModal()`). */
  open: boolean;
  /**
   * Called with `false` when the user asks to close the dialog: Escape, the close button, a
   * backdrop click, or a `<form method="dialog">` inside it. Set `open` to `false` to close it;
   * keep it `true` to refuse (for example while saving).
   */
  onOpenChange: (open: boolean) => void;
  /** The dialog's name: rendered as an `h2` and linked with `aria-labelledby`. */
  title: ReactNode;
  /** Optional text under the title, linked with `aria-describedby`. */
  description?: ReactNode;
  /** Accessible name of the close button. Default `"Close"`; translate it in other languages. */
  closeLabel?: string;
  /** Render the close button (top right). Default `true`; turn it off when the content has its own Cancel button. */
  showCloseButton?: boolean;
  /** Close when the backdrop (outside the panel) is clicked. Default `true`. */
  closeOnBackdropClick?: boolean;
  children?: ReactNode;
}

/** True if the event's point is outside the dialog's box, i.e. on its `::backdrop`. */
function isOnBackdrop(event: MouseEvent<HTMLDialogElement> | PointerEvent<HTMLDialogElement>): boolean {
  // Clicks on the backdrop target the dialog itself; so do clicks on its padding or scrollbar,
  // which are inside its box.
  if (event.target !== event.currentTarget) return false;
  const rect = event.currentTarget.getBoundingClientRect();
  return (
    event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom
  );
}

/**
 * A modal dialog on native `<dialog>` with `showModal()`: the browser makes the rest of the page
 * inert, keeps it in the top layer and moves focus into it. Controlled with `open` and
 * `onOpenChange`; it can stay mounted or be rendered only while open. Focus returns to the
 * element that had it before opening (usually the trigger).
 */
export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(
  {
    open,
    onOpenChange,
    title,
    description,
    closeLabel = "Close",
    showCloseButton = true,
    closeOnBackdropClick = true,
    className,
    children,
    onCancel,
    onClose,
    onClick,
    onPointerDown,
    ...props
  },
  ref,
) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useImperativeHandle(ref, () => dialogRef.current as HTMLDialogElement);
  const titleId = useId();
  const descriptionId = useId();
  // Where focus goes back to on close.
  const returnFocusRef = useRef<HTMLElement | null>(null);
  // Whether the current click started on the backdrop, so a text selection dragged out of the
  // panel doesn't close it.
  const pressedBackdropRef = useRef(false);
  // Re-runs the sync effect when the browser closed the dialog on its own (see handleClose).
  const [syncTick, resync] = useReducer((tick: number) => tick + 1, 0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
      restoreFocus(dialog);
    }
  }, [open, syncTick]);

  // Rendered only while open and then unmounted: the dialog leaves the DOM without close(),
  // so the browser doesn't restore focus.
  useEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      // Still in the DOM: not a real unmount (Strict Mode runs effects twice in development).
      // Closing here would fire `close` and make the parent close the dialog.
      if (!dialog || dialog.isConnected) return;
      restoreFocus(dialog);
    };
  }, []);

  function restoreFocus(dialog: HTMLDialogElement) {
    const target = returnFocusRef.current;
    returnFocusRef.current = null;
    const active = document.activeElement;
    // Browsers already restore focus on close(); only step in when focus was left on the body
    // or inside the (closed or removed) dialog, so focus an app moved elsewhere stays there.
    const lost = !active || active === document.body || dialog.contains(active);
    if (target?.isConnected && lost) target.focus();
  }

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    onCancel?.(event);
    // Escape: let the parent decide through `open`, so the state never drifts from the DOM.
    event.preventDefault();
    onOpenChange(false);
  }

  function handleClose(event: SyntheticEvent<HTMLDialogElement>) {
    onClose?.(event);
    if (!open) return;
    // Closed by the browser while `open` is still true: a `<form method="dialog">`, or Escape
    // when the browser doesn't let the cancel be prevented. Tell the parent, then re-sync, which
    // reopens the dialog if the parent keeps it open.
    onOpenChange(false);
    resync();
  }

  function handlePointerDown(event: PointerEvent<HTMLDialogElement>) {
    onPointerDown?.(event);
    pressedBackdropRef.current = isOnBackdrop(event);
  }

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    onClick?.(event);
    const pressedBackdrop = pressedBackdropRef.current;
    pressedBackdropRef.current = false;
    if (closeOnBackdropClick && pressedBackdrop && isOnBackdrop(event)) onOpenChange(false);
  }

  return (
    <dialog
      {...props}
      ref={dialogRef}
      // theme.css locks the page's scroll while a dialog with this attribute is modal.
      data-ui-dialog=""
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={handleCancel}
      onClose={handleClose}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      // No display utilities here: they would override the browser's `display: none` while closed.
      className={cn(
        "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-arcana-accent/20 bg-arcana-ink p-6 text-left font-sans text-arcana-parchment shadow-2xl animate-dialog-enter backdrop:bg-arcana-ink/80 backdrop:backdrop-blur-sm sm:p-8",
        className,
      )}
    >
      <h2 id={titleId} className={cn("font-serif text-2xl font-light text-arcana-parchment", showCloseButton && "pr-10")}>
        {title}
      </h2>
      {description && (
        <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-arcana-mist">
          {description}
        </p>
      )}
      {children && <div className="mt-6">{children}</div>}
      {/* Last in the DOM so focus starts on the content's first control; shown top right. */}
      {showCloseButton && (
        <button
          type="button"
          aria-label={closeLabel}
          onClick={() => onOpenChange(false)}
          className="absolute top-3 right-3 flex size-11 cursor-pointer items-center justify-center rounded-md text-arcana-muted transition-colors hover:text-arcana-parchment focus-ring"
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
    </dialog>
  );
});
