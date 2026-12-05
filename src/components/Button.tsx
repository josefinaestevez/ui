import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes, type MouseEvent } from "react";
import { cn } from "../utils/cn.js";
import { Spinner } from "./Spinner.js";

const buttonStyles = cva(
  "inline-flex items-center justify-center gap-2 font-sans font-medium transition-colors focus-ring disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-arcana-accent text-arcana-ink hover:bg-arcana-accent/90",
        ghost: "border border-arcana-accent/40 text-arcana-parchment hover:bg-arcana-accent/10",
        danger: "border border-arcana-danger/40 text-arcana-danger hover:bg-arcana-danger/10",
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
  },
);

/**
 * Button classes, e.g. for a link styled as a button. A `className` passed here is merged with
 * tailwind-merge, so it replaces conflicting base classes: `buttonVariants({ className: "px-4" })`.
 */
export function buttonVariants(props?: Parameters<typeof buttonStyles>[0]) {
  return cn(buttonStyles(props));
}

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

function blockActivation(event: MouseEvent<HTMLButtonElement>) {
  // Cancels the click and, for submit buttons, the form submission (including Enter in an input).
  event.preventDefault();
}

/**
 * Renders in Server Components as long as `isLoading` is not set, no handler is passed and it
 * is not an `aria-disabled` submit or reset button: a handler is only attached to cancel those.
 * Loading is client state, so set `isLoading` from a Client Component.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, shape, isLoading = false, disabled, className, children, type = "button", onClick, ...props },
  ref,
) {
  const ariaDisabled = props["aria-disabled"];
  const blocked = isLoading || ariaDisabled === true || ariaDisabled === "true";
  // A plain aria-disabled button with no onClick has nothing to cancel, so it gets no handler
  // and still renders in Server Components; submit and reset buttons need the handler.
  const cancelClick = isLoading || (blocked && (onClick !== undefined || type !== "button"));
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      // While loading or aria-disabled the button stays focusable (not disabled) so keyboard
      // and screen-reader users keep their place; mouse hover/clicks are off via
      // pointer-events, and keyboard clicks and form submits are cancelled.
      disabled={disabled}
      aria-disabled={blocked || undefined}
      aria-busy={isLoading || props["aria-busy"] || undefined}
      onClick={cancelClick ? blockActivation : onClick}
      className={buttonVariants({ variant, size, shape, className })}
    >
      {isLoading && <Spinner size={16} aria-hidden />}
      {children}
    </button>
  );
});
