import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type DetailsHTMLAttributes, type ReactNode } from "react";
import { cn } from "../utils/cn.js";

const disclosureVariants = cva("font-sans text-sm", {
  variants: {
    variant: {
      inline: "",
      // No padding here: it lives on the summary and the content, so the whole summary row
      // (not only its text) is clickable.
      card: "rounded-xl border border-arcana-accent/10 bg-arcana-ink/40",
    },
  },
  defaultVariants: {
    variant: "inline",
  },
});

export interface DisclosureProps
  extends
    Omit<DetailsHTMLAttributes<HTMLDetailsElement>, "open">,
    VariantProps<typeof disclosureVariants> {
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
export const Disclosure = forwardRef<HTMLDetailsElement, DisclosureProps>(
  function Disclosure(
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
            "flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-sm font-medium text-arcana-parchment/80 transition-colors hover:text-arcana-parchment focus-ring [&::-webkit-details-marker]:hidden",
            variant === "card" &&
              "rounded-xl px-5 py-4 focus-visible:ring-offset-0"
          )}
        >
          <span>{summary}</span>
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            width={16}
            height={16}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 text-arcana-accent [details[open]>summary>&]:rotate-180 motion-safe:transition-transform motion-safe:duration-200"
          >
            <path d="m4 6 4 4 4-4" />
          </svg>
        </summary>
        <div
          className={cn(
            "leading-relaxed text-arcana-mist",
            variant === "card" ? "px-5 pb-4" : "mt-3"
          )}
        >
          {children}
        </div>
      </details>
    );
  }
);
