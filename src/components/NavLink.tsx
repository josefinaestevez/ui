import type { ComponentPropsWithoutRef, ElementType } from "react";
import type { LinkComponent } from "../types.js";
import { cn } from "../utils/cn.js";

type NavLinkOwnProps<C extends LinkComponent> = {
  active?: boolean;
  /** Router link to render, e.g. `next/link`. Its extra props (like `prefetch`) are accepted too. */
  linkComponent?: C;
};

export type NavLinkProps<C extends LinkComponent = "a"> = NavLinkOwnProps<C> &
  Omit<ComponentPropsWithoutRef<C>, keyof NavLinkOwnProps<C>> & { href: string };

export function NavLink<C extends LinkComponent = "a">({
  active = false,
  linkComponent,
  className,
  ...props
}: NavLinkProps<C>) {
  const Link: ElementType = linkComponent ?? "a";
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex min-h-11 items-center whitespace-nowrap rounded-sm font-sans text-xs uppercase tracking-widest transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arcana-accent/60",
        !active && "text-arcana-muted hover:text-arcana-mist",
        className as string | undefined,
        // After className, so a plain text colour in className doesn't hide which link is active
        // (variant colours like `hover:` still apply). To restyle the active link, use
        // `aria-[current=page]:` utilities in className.
        active && "text-arcana-accent",
      )}
      {...props}
    />
  );
}
