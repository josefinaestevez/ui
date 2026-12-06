import { cva } from "class-variance-authority";
import { cn } from "../utils/cn.js";

// Kept out of Button.tsx, which is a Client Component, so apps can call `buttonVariants`
// from Server Components (a "use client" module only exports client references).
const buttonStyles = cva(
  "inline-flex items-center justify-center gap-2 font-sans font-medium transition-colors focus-ring disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-arcana-accent text-arcana-ink hover:bg-arcana-accent/90",
        ghost:
          "border border-arcana-accent/40 text-arcana-parchment hover:bg-arcana-accent/10",
        danger:
          "border border-arcana-danger/40 text-arcana-danger hover:bg-arcana-danger/10",
      },
      size: {
        sm: "px-4 py-2 text-xs",
        md: "px-6 py-3 text-sm",
        lg: "px-8 py-4 text-base",
      },
      shape: {
        rounded: "rounded-md",
        pill: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      shape: "rounded",
    },
  }
);

/**
 * Button classes, e.g. for a link styled as a button. A `className` passed here is merged with
 * tailwind-merge, so it replaces conflicting base classes: `buttonVariants({ className: "px-4" })`.
 */
export function buttonVariants(props?: Parameters<typeof buttonStyles>[0]) {
  return cn(buttonStyles(props));
}
