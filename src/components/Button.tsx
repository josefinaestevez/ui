import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Spinner } from "./Spinner.js";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-md font-sans font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arcana-accent focus-visible:ring-offset-2 focus-visible:ring-offset-arcana-ink disabled:pointer-events-none disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-arcana-accent text-arcana-ink hover:bg-arcana-accent/90",
        ghost: "border border-arcana-accent/40 text-arcana-parchment hover:bg-arcana-accent/10",
        danger: "border border-red-500/40 text-red-400 hover:bg-red-500/10",
      },
      size: {
        sm: "px-4 py-2 text-xs",
        md: "px-6 py-3 text-sm",
        lg: "px-8 py-4 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, isLoading = false, disabled, className, children, type = "button", onClick, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      // While loading the button stays focusable (aria-disabled, not disabled) so keyboard
      // and screen-reader users keep their place; clicks and form submits are blocked.
      disabled={disabled}
      aria-disabled={isLoading || undefined}
      aria-busy={isLoading || undefined}
      onClick={(event) => {
        if (isLoading) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      className={clsx(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {isLoading && <Spinner size={16} aria-hidden />}
      {children}
    </button>
  );
});
