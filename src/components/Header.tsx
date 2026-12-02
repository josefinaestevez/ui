import { clsx } from "clsx";
import type { ReactNode } from "react";
import type { LinkComponent } from "../types.js";
import { NavLink } from "./NavLink.js";

export interface HeaderNavItem {
  href: string;
  label: ReactNode;
  active?: boolean;
  /** Extra props for the link component, e.g. `{ prefetch: false }` for `next/link`. */
  linkProps?: Record<string, unknown>;
}

export interface HeaderProps {
  brand: ReactNode;
  brandHref?: string;
  brandLabel?: string;
  items?: HeaderNavItem[];
  navLabel?: string;
  actions?: ReactNode;
  linkComponent?: LinkComponent;
  fixed?: boolean;
  className?: string;
}

export function Header({
  brand,
  brandHref = "/",
  brandLabel,
  items = [],
  navLabel = "Main",
  actions,
  linkComponent: Link = "a",
  fixed = false,
  className,
}: HeaderProps) {
  return (
    <header
      className={clsx(
        "z-50 flex items-center justify-between gap-6 border-b border-arcana-accent/10 bg-arcana-ink/80 px-6 py-4 backdrop-blur-sm",
        fixed && "fixed inset-x-0 top-0",
        className,
      )}
    >
      <Link
        href={brandHref}
        aria-label={brandLabel}
        className="group flex items-center gap-2 font-serif text-xl tracking-wide text-arcana-parchment transition-colors hover:text-arcana-accent"
      >
        {brand}
      </Link>
      <div className="flex items-center gap-6">
        {items.length > 0 && (
          <nav aria-label={navLabel}>
            <ul className="flex items-center gap-6">
              {items.map((item) => (
                <li key={item.href}>
                  <NavLink {...item.linkProps} href={item.href} active={item.active} linkComponent={Link}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {actions}
      </div>
    </header>
  );
}
