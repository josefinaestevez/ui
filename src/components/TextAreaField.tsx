"use client";

import { forwardRef, useId, useState, type ChangeEvent, type ReactNode, type TextareaHTMLAttributes } from "react";
import { cn } from "../utils/cn.js";
import { FieldLabel, FieldMessages, useFieldIds } from "../utils/field.js";
import { inputVariants } from "./TextField.js";

export interface TextAreaFieldProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "className" | "children"
> {
  /** Visible label, linked to the textarea. */
  label: ReactNode;
  /** Hide the label visually (`sr-only`); it still names the textarea. See `TextField`'s `hideLabel`. */
  hideLabel?: boolean;
  /** Help text under the textarea, linked with `aria-describedby`. */
  hint?: ReactNode;
  /**
   * Error message under the textarea. Linked with `aria-describedby` and sets `aria-invalid`.
   * Pass `undefined`, `null`, `false` or `""` when there is none (see `TextField`'s `error`).
   */
  error?: ReactNode;
  /**
   * Show a character count under the textarea, e.g. "120/500". Needs `maxLength`; ignored without it.
   * The count is linked with `aria-describedby`, so it is read when the field is focused, not on every keystroke.
   */
  showCount?: boolean;
  /** Formats the count (default `` `${count}/${max}` ``); pass a translation, e.g. `(n, max) => \`${n} de ${max}\``. */
  formatCount?: (count: number, max: number) => ReactNode;
  /** Classes for the wrapper `div` (layout, margins). */
  className?: string;
  /** Classes for the `textarea`, merged after the base classes so they win. */
  textareaClassName?: string;
}

const defaultFormatCount = (count: number, max: number) => `${count}/${max}`;

function length(value: TextareaHTMLAttributes<HTMLTextAreaElement>["value"]) {
  if (value === undefined || value === null) return 0;
  return (Array.isArray(value) ? value.join(",") : String(value)).length;
}

/**
 * A labelled multi-line text field with optional hint, error and character count: `TextField`'s
 * contract for a `<textarea>`. Native props (`name`, `rows`, `value`, `onChange`, `maxLength`,
 * `required`…) and the ref go to the `textarea`; `className` styles the wrapper. A Client
 * Component (the count follows typing in an uncontrolled field); render it from Server Components
 * with serializable props.
 */
export const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(function TextAreaField(
  {
    label,
    hideLabel = false,
    hint,
    error,
    showCount = false,
    formatCount = defaultFormatCount,
    className,
    textareaClassName,
    id,
    required,
    rows = 4,
    onChange,
    ...props
  },
  ref
) {
  // The cap the count shows, or undefined when there is no count.
  const max = showCount && props.maxLength !== undefined && props.maxLength >= 0 ? props.maxLength : undefined;
  const [uncontrolledLength, setUncontrolledLength] = useState(() => length(props.defaultValue));
  const count = props.value !== undefined ? length(props.value) : uncontrolledLength;
  const countId = useId();
  const { controlId, hintId, errorId, hasError, ariaDescribedBy } = useFieldIds({
    id,
    hint,
    error,
    describedBy: props["aria-describedby"],
    extra: [max !== undefined && countId],
  });

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    if (props.value === undefined) setUncontrolledLength(event.target.value.length);
    onChange?.(event);
  }

  return (
    <div className={className}>
      <FieldLabel htmlFor={controlId} hidden={hideLabel} required={required}>
        {label}
      </FieldLabel>
      <textarea
        {...props}
        ref={ref}
        id={controlId}
        rows={rows}
        required={required}
        onChange={handleChange}
        aria-invalid={hasError || props["aria-invalid"] || undefined}
        aria-describedby={ariaDescribedBy}
        className={inputVariants({ className: cn("rounded-xl p-4 leading-relaxed", textareaClassName) })}
      />
      <FieldMessages hint={hint} error={error} hintId={hintId} errorId={errorId} />
      {max !== undefined && (
        <div id={countId} className="mt-1.5 text-right font-sans text-xs text-arcana-muted tabular-nums">
          {formatCount(count, max)}
        </div>
      )}
    </div>
  );
});
