import { cva } from "class-variance-authority";
import { cn } from "../utils/cn.js";

// Kept out of Button.tsx, which is a Client Component, so apps can call `buttonVariants`
// from Server Components (a "use client" module only exports client references).
// Every size is at least 44px tall (`min-h-11`, WCAG 2.5.5 target size), the link variant included.
// Tailwind 4 gives buttons the default cursor, so the pointer is set here.
const buttonStyles = cva(
  "inline-flex min-h-11 cursor-pointer rounded-button items-center justify-center gap-2 font-text font-medium transition-colors focus-ring disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-accent text-surface hover:bg-accent/90",
        ghost: "border border-accent/40 text-text hover:bg-accent/10",
        danger: "border border-danger/40 text-danger hover:bg-danger/10",
        // A button that reads as a text link (underlined on hover): no border or background, and no padding (set in
        // compoundVariants, which come after the size's padding); the size sets the text size.
        link: "underline-offset-4 hover:underline",
      },
      // Text colour of `variant: "link"`; the other variants ignore it.
      tone: {
        accent: "",
        muted: "",
        danger: "",
      },
      size: {
        sm: "px-4 py-2 text-xs",
        md: "px-6 py-3 text-sm",
        lg: "px-8 py-4 text-base",
      },
      // Without a shape, the corners come from the theme's `--radius-button` (6px unless the app sets it), so an
      // app picks its button shape once in CSS; `rounded` and `pill` override it for one button.
      shape: {
        rounded: "rounded-md",
        pill: "rounded-full",
      },
    },
    compoundVariants: [
      // No padding, so the width needs its own minimum to keep a 44px target on short labels.
      { variant: "link", className: "min-w-11 p-0" },
      { variant: "link", tone: "accent", className: "text-accent" },
      { variant: "link", tone: "muted", className: "text-text-muted hover:text-text-secondary" },
      { variant: "link", tone: "danger", className: "text-danger" },
    ],
    defaultVariants: {
      variant: "primary",
      tone: "accent",
      size: "md",
    },
  }
);

/**
 * Button classes, e.g. for a link styled as a button. `variant: "link"` styles a button as a text
 * link, coloured by `tone` (`accent`, `muted` or `danger`); it keeps the 44px touch target, so in
 * running text pass `className: "min-h-0 min-w-0 underline"` (underlined, so it isn't told apart by colour alone). A `className` passed here is merged with
 * tailwind-merge, so it replaces conflicting base classes: `buttonVariants({ className: "px-4" })`.
 */
export function buttonVariants(props?: Parameters<typeof buttonStyles>[0]) {
  return cn(buttonStyles(props));
}
