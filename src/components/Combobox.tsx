"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useState,
  type ForwardedRef,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { cn } from "../utils/cn.js";
import { isPresent } from "../utils/isPresent.js";
import { Spinner } from "./Spinner.js";
import { inputVariants } from "./TextField.js";

export interface ComboboxOption {
  /** Stable and unique among the options (used as the React key). */
  id: string;
  /** The option's main line, read as its name. */
  label: ReactNode;
  /** A second, muted line (e.g. the region and country of a place), cut to one line. */
  description?: ReactNode;
}

export interface ComboboxProps<O extends ComboboxOption = ComboboxOption> extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "onSelect" | "className" | "children" | "type" | "role"
> {
  /** The text in the field. */
  value: string;
  /** Called on every edit of the text. */
  onValueChange: (value: string) => void;
  /**
   * The suggestions for the current text. New suggestions (other ids) open the list with the first
   * highlighted; an empty array closes it. After an edit or a pick the current ones are stale and
   * stay hidden until other ids arrive, so clear them on edit and fetch again. Fetching, debouncing and caching stay in the app.
   */
  options: O[];
  /** Called when the reader picks an option with Enter or a click. The list closes. */
  onSelect: (option: O) => void;
  /** The list's accessible name, e.g. "Matching places". */
  listLabel: string;
  /**
   * Called on Enter when no list is open or ready to reopen, e.g. to search straight away. Without
   * it, Enter does what it does in any field (submits the form).
   */
  onEnter?: () => void;
  /** Show a spinner in the field while suggestions load. */
  loading?: boolean;
  /** Announced (not shown) while `loading`, e.g. "Searching…". */
  loadingLabel?: string;
  /** Mark the field as holding a picked option: an accent border and a check mark. */
  confirmed?: boolean;
  /** A message under the field, e.g. "No places found", in a `role="status"` region. */
  status?: ReactNode;
  /** Classes for the wrapper `div` (layout, margins), merged last. */
  className?: string;
  /** Classes for the `input`, merged after the base classes so they win. */
  inputClassName?: string;
}

/**
 * A text field with a list of suggestions to pick from (the ARIA combobox pattern, list autocomplete).
 * Arrow keys move through the list, Enter picks, Escape closes the list only (not a dialog around it)
 * and Tab leaves it without picking; ArrowDown or Enter brings the last suggestions back. The app owns
 * the text and the options, so it decides when and how to search. Label the field with a `<label
 * htmlFor>` and the input's `id`; other props (`id`, `placeholder`, `aria-invalid`,
 * `aria-describedby`, `aria-required`…) and the ref go to the input. The list drops down under the
 * field inside its container, so in a scrolling container (a `Dialog`'s body) leave it room below.
 */
export const Combobox = forwardRef(function Combobox<O extends ComboboxOption>(
  {
    value,
    onValueChange,
    options,
    onSelect,
    listLabel,
    onEnter,
    loading = false,
    loadingLabel,
    confirmed = false,
    status,
    className,
    inputClassName,
    onKeyDown,
    onFocus,
    onBlur,
    ...props
  }: ComboboxProps<O>,
  ref: ForwardedRef<HTMLInputElement>
) {
  const listId = useId();
  const optionId = (index: number) => `${listId}-option-${index}`;
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  // Whether the options still match the text: not after an edit or a pick, until new ones arrive.
  // Stale options are never shown again, so Enter can't pick one meant for older text.
  const [fresh, setFresh] = useState(false);
  // New suggestions open the list with the first one highlighted (state adjusted while rendering,
  // React's pattern for state that follows a prop). Compared by ids, so an array rebuilt on every
  // render with the same options doesn't reopen the list.
  const optionsKey = options.map((option) => option.id).join("\n");
  const [shownKey, setShownKey] = useState(optionsKey);
  if (optionsKey !== shownKey) {
    setShownKey(optionsKey);
    setFresh(options.length > 0);
    setOpen(options.length > 0);
    setActiveIndex(options.length > 0 ? 0 : -1);
  }
  const available = fresh && options.length > 0;
  // Shown only while the field has focus: suggestions that arrive after the reader moved on wait
  // until they come back.
  const isOpen = open && focused && available;

  // Focus stays in the field (aria-activedescendant), so keep the highlighted option in view.
  useEffect(() => {
    if (!isOpen || activeIndex < 0) return;
    document.getElementById(`${listId}-option-${activeIndex}`)?.scrollIntoView?.({ block: "nearest" });
  }, [isOpen, activeIndex, listId]);

  function close() {
    setOpen(false);
    setActiveIndex(-1);
  }

  function select(option: O) {
    close();
    setFresh(false);
    onSelect(option);
  }

  function reopen() {
    setOpen(true);
    setActiveIndex(0);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    // Enter or an arrow that ends an IME composition belongs to the composition.
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      if (isOpen && activeIndex >= 0) select(options[activeIndex]!);
      // Open with nothing highlighted (refocused), or closed on these suggestions: highlight the first.
      else if (available) reopen();
      else if (onEnter) onEnter();
      else return;
      event.preventDefault();
    } else if (event.key === "ArrowDown") {
      if (!available) return;
      event.preventDefault();
      if (!isOpen) reopen();
      else setActiveIndex((index) => Math.min(index + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      if (!isOpen) return;
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Escape") {
      if (!isOpen) return;
      // Closes only the list, not a dialog the field is in.
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === "Tab" && isOpen) {
      // Tabbing on leaves the list behind; a choice needs Enter or a click.
      close();
    }
  }

  return (
    <div
      className={cn("relative", className)}
      // Close the list when focus leaves the field and the list (Shift+Tab, or a click elsewhere).
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close();
      }}
    >
      <div className="relative">
        <input
          autoComplete="off"
          {...props}
          ref={ref}
          type="text"
          role="combobox"
          value={value}
          onChange={(event) => {
            setFresh(false);
            close();
            onValueChange(event.target.value);
          }}
          onKeyDown={handleKeyDown}
          onFocus={(event) => {
            onFocus?.(event);
            setFocused(true);
            // Back in the field: show the suggestions again, with nothing highlighted, unless they
            // arrived while it was away (then the first stays highlighted).
            if (available && !open) setOpen(true);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            setFocused(false);
          }}
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined}
          className={inputVariants({ className: cn("pr-10", confirmed && "border-accent", inputClassName) })}
        />
        <div className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm" aria-hidden="true">
          {loading ? (
            <Spinner size={16} className="text-accent" />
          ) : (
            confirmed && <span className="text-accent">✓</span>
          )}
        </div>
      </div>

      <div role="status" className={loading ? "sr-only" : "mt-1.5 font-text text-xs text-text-muted empty:hidden"}>
        {loading ? loadingLabel : isPresent(status) ? status : null}
      </div>

      <ul
        id={listId}
        role="listbox"
        aria-label={listLabel}
        hidden={!isOpen}
        // Keeps focus in the field when the list's border or scrollbar is pressed, so it stays open.
        onMouseDown={(event) => event.preventDefault()}
        className="absolute z-20 mt-1 max-h-80 w-full overflow-y-auto rounded-lg border border-accent/20 bg-surface shadow-xl"
      >
        {options.map((option, index) => (
          <li
            key={option.id}
            id={optionId(index)}
            role="option"
            aria-selected={index === activeIndex}
            onClick={() => select(option)}
            onMouseEnter={() => setActiveIndex(index)}
            className={cn(
              "cursor-pointer px-4 py-3",
              index === activeIndex ? "bg-accent/10" : "hover:bg-accent/5",
              index > 0 && "border-t border-accent/10"
            )}
          >
            <span className="block font-text text-sm text-text">{option.label}</span>
            {isPresent(option.description) && (
              <span className="block truncate font-text text-xs text-text-muted">{option.description}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}) as <O extends ComboboxOption = ComboboxOption>(
  props: ComboboxProps<O> & { ref?: Ref<HTMLInputElement> }
) => ReactElement;
