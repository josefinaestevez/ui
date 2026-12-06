import { cva } from "class-variance-authority";
import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../utils/cn.js";
import { isPresent } from "../utils/isPresent.js";

// The resting border is accent/60 (3.24:1 on ink), so the field's edge meets WCAG 1.4.11
// non-text contrast (3:1); the apps' accent/20 was 1.34:1. `aria-invalid` switches it to danger,
// so an input styled with `inputVariants` and marked invalid by the app gets the error look too.
const inputStyles = cva(
  "block min-h-11 w-full rounded-lg border border-arcana-accent/60 bg-arcana-ink px-4 py-3 font-sans text-base text-arcana-parchment scheme-dark transition-colors placeholder:text-arcana-muted hover:border-arcana-accent focus-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-arcana-accent/60 aria-invalid:border-arcana-danger aria-invalid:hover:border-arcana-danger"
);

/**
 * Text input classes, for an input `TextField` doesn't cover (a combobox, a `select`, an input
 * inside a custom layout). Set `aria-invalid` on the element for the error border. A `className`
 * passed here is merged with tailwind-merge, so it replaces conflicting base classes:
 * `inputVariants({ className: "pr-10" })`.
 */
export function inputVariants(props?: Parameters<typeof inputStyles>[0]) {
  return cn(inputStyles(props));
}

export interface TextFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "className" | "children"
> {
  /** Visible label, linked to the input. Put "(optional)" text here if the app marks optional fields. */
  label: ReactNode;
  /**
   * Hide the label visually (`sr-only`); it stays in the DOM and still names the input. Prefer a
   * visible label: use this only when the design already gives the context (e.g. a compact
   * sign-in form under a "Sign in" heading). A placeholder alone is not a label. The required
   * asterisk is hidden with the label, so show that fields are required some other way.
   */
  hideLabel?: boolean;
  /** Help text under the input, linked with `aria-describedby`. */
  hint?: ReactNode;
  /**
   * Error message under the input. Linked with `aria-describedby` and sets `aria-invalid`.
   * Pass the message itself (text, or an element that renders text) and `undefined`, `null`,
   * `false` or `""` when there is none: `true` or a component that may render nothing still
   * counts as an error. Join several messages into one string.
   */
  error?: ReactNode;
  /** Classes for the wrapper `div` (layout, margins). */
  className?: string;
  /** Classes for the `input`, merged after the base classes so they win. */
  inputClassName?: string;
}

/**
 * A labelled text input with optional hint and error. Native input props (`type`, `name`,
 * `value`, `onChange`, `required`…) and the ref go to the `input`; `className` styles the
 * wrapper. Has no client-side state, so it renders in Server Components (pass event handlers
 * such as `onChange` from a Client Component).
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  function TextField(
    {
      label,
      hideLabel = false,
      hint,
      error,
      className,
      inputClassName,
      id,
      required,
      ...props
    },
    ref
  ) {
    const generatedId = useId();
    // `||`, not `??`: an empty id would break the label link and the hint and error ids.
    const inputId = id || generatedId;
    // Generated, not built from a caller's id, which may contain spaces (aria-describedby is a list).
    const hintId = `${generatedId}-hint`;
    const errorId = `${generatedId}-error`;
    const hasHint = isPresent(hint);
    const hasError = isPresent(error);
    // The error comes first (also on screen) so it is announced before the hint; a caller's ids are kept.
    const describedBy =
      [hasError && errorId, hasHint && hintId, props["aria-describedby"]]
        .filter(Boolean)
        .join(" ") || undefined;
    return (
      <div className={className}>
        <label
          htmlFor={inputId}
          className={
            hideLabel
              ? "sr-only"
              : "mb-1.5 block font-sans text-sm text-arcana-mist"
          }
        >
          {label}
          {required && (
            // Decorative: the native `required` already tells assistive tech.
            <span aria-hidden="true" className="ml-1 text-arcana-accent">
              *
            </span>
          )}
        </label>
        <input
          {...props}
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={hasError || props["aria-invalid"] || undefined}
          aria-describedby={describedBy}
          className={inputVariants({ className: inputClassName })}
        />
        {/* divs, not p, so a hint or error can contain block elements. The error comes first,
          matching the aria-describedby order. */}
        {hasError && (
          <div
            id={errorId}
            className="mt-1.5 font-sans text-sm text-arcana-danger"
          >
            {error}
          </div>
        )}
        {hasHint && (
          <div
            id={hintId}
            className="mt-1.5 font-sans text-xs text-arcana-muted"
          >
            {hint}
          </div>
        )}
      </div>
    );
  }
);
