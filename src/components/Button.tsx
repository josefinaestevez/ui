"use client";

import type { VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes, type MouseEvent } from "react";
import { buttonVariants } from "./buttonVariants.js";
import { Spinner } from "./Spinner.js";

export interface ButtonProps
  extends
    ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

function blockActivation(event: MouseEvent<HTMLButtonElement>) {
  // Cancels the click and, for submit buttons, the form submission (including Enter in an input).
  event.preventDefault();
}

/**
 * A Client Component (it attaches a click handler while loading or aria-disabled), so it can be
 * rendered from Server Components with any serializable props. For a link styled as a button,
 * use `buttonVariants` from Server Components.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant,
      size,
      shape,
      isLoading = false,
      disabled,
      className,
      children,
      type = "button",
      onClick,
      ...props
    },
    ref
  ) {
    const ariaDisabled = props["aria-disabled"];
    const blocked =
      isLoading || ariaDisabled === true || ariaDisabled === "true";
    return (
      <button
        {...props}
        ref={ref}
        type={type}
        // While loading or aria-disabled the button stays focusable (not disabled) so keyboard
        // and screen-reader users keep their place; mouse hover/clicks are off via
        // pointer-events, and keyboard clicks and form submits are cancelled
        // (other handlers passed in props, like onKeyDown, still run).
        disabled={disabled}
        aria-disabled={blocked || undefined}
        aria-busy={isLoading || props["aria-busy"] || undefined}
        onClick={blocked ? blockActivation : onClick}
        className={buttonVariants({ variant, size, shape, className })}
      >
        {isLoading && <Spinner size={16} aria-hidden />}
        {children}
      </button>
    );
  }
);
