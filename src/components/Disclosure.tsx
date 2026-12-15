import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type DetailsHTMLAttributes, type ReactNode } from "react";
import { cn } from "../utils/cn.js";

const disclosureVariants = cva("font-text text-sm", {
  variants: {
    variant: {
      inline: "",
      // No padding here: it lives on the summary and the content, so the whole summary row
      // (not only its text) is clickable.
      card: "rounded-xl border border-accent/10 bg-surface/40",
    },
  },
  defaultVariants: {
    variant: "inline",
  },
});

export interface DisclosureProps
  extends Omit<DetailsHTMLAttributes<HTMLDetailsElement>, "open">, VariantProps<typeof disclosureVariants> {
  /**
   * The always-visible toggle text. Keep it to text or inline content: it sits inside the
   * native `<summary>`, which browsers expose as a button, so headings or links in it lose
   * their meaning.
   */
  summary: ReactNode;
  /**
   * Start expanded. After that the browser tracks open/closed; React only re-applies it if
   * this prop changes.
   */
  defaultOpen?: boolean;
  children?: ReactNode;
}

/**
 * Expand/collapse built on native `<details>`/`<summary>`: keyboard and screen-reader
 * support come from the browser, it works without JavaScript and renders in Server
 * Components. Give several the same `name` to make an exclusive accordion.
 */
export const Disclosure = forwardRef<HTMLDetailsElement, DisclosureProps>(function Disclosure(
  { summary, defaultOpen = false, variant, className, children, ...props },
  ref
) {
  return (
    <details
      {...props}
      ref={ref}
      open={defaultOpen || undefined}
      // The user may toggle it before hydration (or the parser may close one of several
      // with the same `name`); that's expected, not a mismatch worth warning about.
      suppressHydrationWarning
      className={cn(disclosureVariants({ variant }), className)}
    >
      <summary
        className={cn(
          "min-h-11 cursor-pointer list-none items-center rounded-sm transition-colors focus-ring [&::-webkit-details-marker]:hidden",
          // A card is a section: its whole row is the toggle. Inline is a small text toggle in the
          // accent, as wide as its text, so it reads the same under a paragraph, in a list row or
          // on its own (#306 in Phase).
          variant === "card"
            ? "flex justify-between gap-3 rounded-xl px-5 py-4 font-medium text-text/80 hover:text-text focus-visible:ring-offset-0"
            : "inline-flex min-w-11 gap-1.5 text-accent hover:text-text"
        )}
      >
        <span>{summary}</span>
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          width={variant === "card" ? 16 : 14}
          height={variant === "card" ? 16 : 14}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "shrink-0 [details[open]>summary>&]:rotate-180 motion-safe:transition-transform motion-safe:duration-200",
            variant === "card" && "text-accent"
          )}
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </summary>
      <div className={cn("leading-relaxed text-text-secondary", variant === "card" ? "px-5 pb-4" : "mt-1")}>
        {children}
      </div>
    </details>
  );
});
