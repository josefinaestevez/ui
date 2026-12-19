import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "./cn.js";
import { isPresent } from "./isPresent.js";

export interface ChoiceProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className" | "children"> {
  /** The visible label, read as the control's name. The whole row is clickable. */
  label: ReactNode;
  /** Help text under the label, linked with `aria-describedby` (not part of the name). */
  hint?: ReactNode;
  /** Classes for the wrapper `div` (layout, margins), merged last. */
  className?: string;
  /** Classes for the row (the `label`), merged last, e.g. a hover background. */
  rowClassName?: string;
}

/**
 * A native checkbox or radio in a labelled row at least 44px tall, in the accent colour, with an
 * optional hint. Shared by `Checkbox` and `Radio`. Not part of the public API.
 */
export const Choice = forwardRef<HTMLInputElement, ChoiceProps & { type: "checkbox" | "radio" }>(function Choice(
  { label, hint, className, rowClassName, id, type, ...props },
  ref
) {
  const generatedId = useId();
  // `||`, not `??`: an empty id would break the hint link.
  const inputId = id || generatedId;
  const hintId = `${generatedId}-hint`;
  const hasHint = isPresent(hint);
  const describedBy = [hasHint && hintId, props["aria-describedby"]].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label
        htmlFor={inputId}
        className={cn(
          "flex min-h-11 cursor-pointer items-start gap-2 py-3 font-text text-sm text-text",
          // Also when a parent fieldset is disabled, which :disabled matches.
          "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60",
          rowClassName
        )}
      >
        <input
          {...props}
          ref={ref}
          id={inputId}
          type={type}
          aria-describedby={describedBy}
          className="mt-0.5 size-4 shrink-0 cursor-[inherit] accent-accent focus-ring"
        />
        <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
      </label>
      {hasHint && (
        <div id={hintId} className="-mt-2 pb-2 pl-6 font-text text-xs text-text-muted">
          {hint}
        </div>
      )}
    </div>
  );
});
