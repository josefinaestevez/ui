import { clsx } from "clsx";
import type { LinkComponent, LinkProps } from "../types.js";

export interface NavLinkProps extends LinkProps {
  active?: boolean;
  linkComponent?: LinkComponent;
}

export function NavLink({ active = false, linkComponent: Link = "a", className, ...props }: NavLinkProps) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={clsx(
        "font-sans text-xs uppercase tracking-widest transition-colors hover:text-arcana-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arcana-accent/60 rounded-sm",
        active ? "text-arcana-accent" : "text-arcana-mist/60",
        className,
      )}
      {...props}
    />
  );
}
