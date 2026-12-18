"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "../utils/cn.js";
import { isPresent } from "../utils/isPresent.js";

export interface ToastOptions {
  /** A link or button next to the message, e.g. "Open" to where the saved thing lives. */
  action?: ReactNode;
  /** How long the toast stays, in milliseconds, while not hovered or focused. Defaults to the provider's. */
  duration?: number;
}

export interface ToastContextValue {
  /** Shows a confirmation. A new toast replaces the one on screen. */
  toast: (message: ReactNode, options?: ToastOptions) => void;
  /** Hides the toast on screen, if any. */
  dismiss: () => void;
}

export interface ToastProviderProps {
  children?: ReactNode;
  /** The close button's accessible name, e.g. "Dismiss" or "Cerrar". */
  dismissLabel: string;
  /** The accessible name of the toast area, e.g. "Notifications" or "Avisos". */
  label: string;
  /** Default time on screen, in milliseconds. 5000 unless set. */
  duration?: number;
  /** Classes for the fixed container, e.g. to lift it above a sticky bottom bar. */
  className?: string;
}

interface ShownToast extends ToastOptions {
  id: number;
  message: ReactNode;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/** Shows confirmations from anywhere below it. Throws outside a `ToastProvider`. */
export function useToast(): ToastContextValue {
  const value = useContext(ToastContext);
  if (!value) throw new Error("useToast must be used inside a ToastProvider");
  return value;
}

/**
 * Brief confirmations ("Password changed", "Saved to your journal"), one at a time, at the bottom
 * of the screen. Call `toast()` from `useToast()`; a new toast replaces the one showing. Errors
 * belong next to what failed (`Alert`), not here, since a toast goes away on its own.
 *
 * The message is announced through a polite `role="status"` region that is always mounted, so
 * screen readers hear it when it arrives. The toast stays while the pointer is over it or focus is
 * in it (WCAG 2.2.1), Escape inside it closes it, and the close button and action are reachable
 * with Tab; when it goes, focus returns to where it was before. Under reduced motion it fades in
 * without moving.
 *
 * A modal `Dialog` makes the rest of the page inert, this area included: close the dialog before
 * calling `toast()`, or the toast is hidden behind it and not announced.
 */
export function ToastProvider({ children, dismissLabel, label, duration = 5000, className }: ToastProviderProps) {
  const [shown, setShown] = useState<ShownToast | null>(null);
  const [paused, setPaused] = useState({ hover: false, focus: false });
  const nextId = useRef(0);
  const area = useRef<HTMLElement>(null);
  // Where focus was before it entered the toast, to put it back when the toast goes.
  const returnFocus = useRef<HTMLElement | null>(null);

  // A toast that goes while focus is in it would drop focus to the body; send it back instead.
  const restoreFocus = useCallback(() => {
    const target = returnFocus.current;
    returnFocus.current = null;
    if (area.current?.contains(document.activeElement) && target?.isConnected) target.focus();
  }, []);
  const dismiss = useCallback(() => {
    restoreFocus();
    setShown(null);
    setPaused({ hover: false, focus: false });
  }, [restoreFocus]);
  const toast = useCallback(
    (message: ReactNode, options?: ToastOptions) => {
      // The old toast's node is replaced without a blur or pointer leave, so its pause would stick.
      restoreFocus();
      nextId.current += 1;
      setShown({ id: nextId.current, message, ...options });
      setPaused({ hover: false, focus: false });
    },
    [restoreFocus]
  );
  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  const isPaused = paused.hover || paused.focus;
  const time = shown?.duration ?? duration;
  // Restarts for each new toast and after a pause, so the reader always gets the full time.
  useEffect(() => {
    if (!shown || isPaused) return;
    const timer = setTimeout(dismiss, time);
    return () => clearTimeout(timer);
  }, [shown, isPaused, time, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <section
        ref={area}
        aria-label={label}
        className={cn(
          "pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4",
          "pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-8",
          className
        )}
      >
        {/* Always mounted, so a screen reader announces each message as it arrives. Keyed, so the same
            message twice is a new node and is announced again. */}
        <div role="status" className="sr-only">
          {shown && <span key={shown.id}>{shown.message}</span>}
        </div>
        {shown && (
          <div
            key={shown.id}
            className={cn(
              "pointer-events-auto flex w-full max-w-sm animate-toast-enter items-center gap-3 rounded-xl border border-accent/35",
              "bg-surface py-2 pr-1 pl-4 font-text text-sm text-text shadow-[0_8px_30px_rgb(0_0_0/0.45)]"
            )}
            // Mouse and pen only: a tap sends no leave until the next tap elsewhere, so it would never resume.
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch") setPaused((p) => ({ ...p, hover: true }));
            }}
            onPointerLeave={() => setPaused((p) => ({ ...p, hover: false }))}
            onFocus={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null))
                returnFocus.current = event.relatedTarget instanceof HTMLElement ? event.relatedTarget : null;
              setPaused((p) => ({ ...p, focus: true }));
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null))
                setPaused((p) => ({ ...p, focus: false }));
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") dismiss();
            }}
          >
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              width={16}
              height={16}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0 text-accent"
            >
              <path d="m3 8.5 3 3 7-7" />
            </svg>
            <p className="min-w-0 flex-1 py-2 leading-relaxed">{shown.message}</p>
            {isPresent(shown.action) && <div className="flex shrink-0 items-center">{shown.action}</div>}
            <button
              type="button"
              aria-label={dismissLabel}
              onClick={dismiss}
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-muted transition-colors hover:text-text focus-ring"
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
          </div>
        )}
      </section>
    </ToastContext.Provider>
  );
}
