"use client";

import type { ReactNode } from "react";
import { cn } from "../utils/cn.js";

export interface SegmentedControlOption<T extends string> {
  value: T;
  label: ReactNode;
}

export interface SegmentedControlProps<T extends string> {
  /** The group's accessible name (`aria-label`), e.g. "View" or "Feedback type". */
  label: string;
  options: readonly SegmentedControlOption<T>[];
  /** The selected option's value. */
  value: T;
  /** Called with the option the reader picked; not called when they press the selected one. */
  onChange: (value: T) => void;
  /** Disables every option (they leave the tab order). */
  disabled?: boolean;
  /**
   * `segmented` (default): equal-width options joined in one bordered bar, for switching views.
   * `chips`: separate rounded options that wrap, for picking a type or category.
   */
  appearance?: "segmented" | "chips";
  /** Classes for the group (layout, width, margins). */
  className?: string;
}

const groupStyles = {
  segmented: "grid auto-cols-fr grid-flow-col rounded-xl border border-arcana-accent/40",
  chips: "flex flex-wrap gap-2",
};

const optionBase =
  "inline-flex min-h-11 cursor-pointer items-center justify-center font-sans text-xs font-medium transition-colors focus-ring hover:text-arcana-parchment disabled:pointer-events-none disabled:opacity-50 aria-pressed:text-arcana-accent";

const optionStyles = {
  // The inner radius is the bar's (rounded-xl, 12px) minus its 1px border, so the selected fill
  // follows the corner; focus-visible:z-10 keeps the focus ring above the neighbouring option.
  segmented: cn(
    optionBase,
    "px-3 py-2 uppercase tracking-wide text-arcana-mist first:rounded-l-[11px] last:rounded-r-[11px] focus-visible:z-10 aria-pressed:bg-arcana-accent/15"
  ),
  chips: cn(
    optionBase,
    "rounded-full border border-arcana-accent/40 px-4 py-2 text-arcana-mist aria-pressed:border-arcana-accent aria-pressed:bg-arcana-accent/10"
  ),
};

/**
 * A group of toggle buttons where exactly one is selected: a `role="group"` named by `label`,
 * with one `aria-pressed` button per option, so screen readers hear which one is on. Each option
 * is a Tab stop and activates with Enter or Space. Use it to switch a view or pick a value in a
 * form (wrap it with a hidden input if the form posts the value); for tabs that show and hide
 * panels, use a `tablist` instead. A Client Component: `onChange` is a function, so render it
 * from a Client Component.
 */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
  appearance = "segmented",
  className,
}: SegmentedControlProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn(groupStyles[appearance], className)}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            disabled={disabled}
            onClick={() => {
              if (!selected) onChange(option.value);
            }}
            className={optionStyles[appearance]}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
