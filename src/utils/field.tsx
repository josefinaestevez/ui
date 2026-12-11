import { useId, type ReactNode } from "react";
import { isPresent } from "./isPresent.js";

/**
 * Ids and `aria-describedby` for a labelled control with an optional hint and error (TextField,
 * TextAreaField). `extra` lists more description ids (e.g. a character count), read after the hint.
 * Not part of the public API.
 */
export function useFieldIds({
  id,
  hint,
  error,
  describedBy,
  extra = [],
}: {
  id: string | undefined;
  hint: ReactNode;
  error: ReactNode;
  describedBy: string | undefined;
  extra?: (string | false)[];
}) {
  const generatedId = useId();
  // `||`, not `??`: an empty id would break the label link and the hint and error ids.
  const controlId = id || generatedId;
  // Generated, not built from a caller's id, which may contain spaces (aria-describedby is a list).
  const hintId = `${generatedId}-hint`;
  const errorId = `${generatedId}-error`;
  const hasHint = isPresent(hint);
  const hasError = isPresent(error);
  // The error comes first (also on screen) so it is announced before the hint; a caller's ids are kept.
  const ariaDescribedBy =
    [hasError && errorId, hasHint && hintId, ...extra, describedBy].filter(Boolean).join(" ") || undefined;
  return { controlId, hintId, errorId, hasHint, hasError, ariaDescribedBy };
}

export function FieldLabel({
  htmlFor,
  hidden,
  required,
  children,
}: {
  htmlFor: string;
  hidden: boolean;
  required: boolean | undefined;
  children: ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className={hidden ? "sr-only" : "mb-1.5 block font-sans text-sm text-arcana-mist"}>
      {children}
      {required && (
        // Decorative: the native `required` already tells assistive tech.
        <span aria-hidden="true" className="ml-1 text-arcana-accent">
          *
        </span>
      )}
    </label>
  );
}

/** The error, then the hint, under a control: the same order as `aria-describedby`. */
export function FieldMessages({
  hint,
  error,
  hintId,
  errorId,
}: {
  hint: ReactNode;
  error: ReactNode;
  hintId: string;
  errorId: string;
}) {
  // divs, not p, so a hint or error can contain block elements.
  return (
    <>
      {isPresent(error) && (
        <div id={errorId} className="mt-1.5 font-sans text-sm text-arcana-danger">
          {error}
        </div>
      )}
      {isPresent(hint) && (
        <div id={hintId} className="mt-1.5 font-sans text-xs text-arcana-muted">
          {hint}
        </div>
      )}
    </>
  );
}
