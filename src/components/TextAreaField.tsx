"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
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
  /**
   * The count's text, with `{count}` and `{max}` replaced (default `"{count}/{max}"`). A string, so a
   * Server Component can pass the translation: `countFormat="{count} de {max}"`.
   */
  countFormat?: string;
  /** Classes for the wrapper `div` (layout, margins). */
  className?: string;
  /** Classes for the `textarea`, merged after the base classes so they win. */
  textareaClassName?: string;
}

function formatCount(format: string, count: number, max: number) {
  return format.replaceAll("{count}", String(count)).replaceAll("{max}", String(max));
}

function length(value: TextareaHTMLAttributes<HTMLTextAreaElement>["value"]) {
  if (value === undefined || value === null) return 0;
  return (Array.isArray(value) ? value.join(",") : String(value)).length;
}

/**
 * A labelled multi-line text field with optional hint, error and character count: `TextField`'s
 * contract for a `<textarea>`. Native props (`name`, `rows`, `value`, `onChange`, `maxLength`,
 * `required`…) and the ref go to the `textarea`; `className` styles the wrapper. A Client
 * Component (the count follows typing and form resets in an uncontrolled field); it takes only
 * serializable props, so Server Components can render it. A value set through the ref in code
 * isn't counted until the next input or reset; control the field (`value`) for that.
 */
export const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(function TextAreaField(
  {
    label,
    hideLabel = false,
    hint,
    error,
    showCount = false,
    countFormat = "{count}/{max}",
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
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const setRefs = useCallback(
    (node: HTMLTextAreaElement | null) => {
      textareaRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );

  // An uncontrolled textarea's text can change without onChange: the browser restores it on back
  // navigation, and a form reset (including React's reset after a `<form action>` succeeds) empties
  // it. Read the length from the element after mount and after every reset of its form.
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const sync = () => setUncontrolledLength(textarea.value.length);
    sync();
    const form = textarea.form;
    if (!form) return;
    // The reset event fires before the fields are reset, so read the value on the next task.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onReset = () => {
      timer = setTimeout(sync);
    };
    form.addEventListener("reset", onReset);
    return () => {
      form.removeEventListener("reset", onReset);
      clearTimeout(timer);
    };
  }, []);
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
        ref={setRefs}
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
          {formatCount(countFormat, count, max)}
        </div>
      )}
    </div>
  );
});
