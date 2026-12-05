import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { LinkComponent } from "../types.js";
import { NavLink } from "./NavLink.js";
import { cn } from "../utils/cn.js";

export interface HeaderNavItem<C extends LinkComponent = "a"> {
  href: string;
  label: ReactNode;
  active?: boolean;
  /** Extra props for the link component, e.g. `{ prefetch: false }` for `next/link`. */
  linkProps?: Partial<Omit<ComponentPropsWithoutRef<C>, "href" | "className" | "children">>;
}

export interface HeaderProps<C extends LinkComponent = "a"> {
  brand: ReactNode;
  brandHref?: string;
  brandLabel?: string;
  items?: HeaderNavItem<C>[];
  navLabel?: string;
  actions?: ReactNode;
  linkComponent?: C;
  fixed?: boolean;
  className?: string;
}

export function Header<C extends LinkComponent = "a">({
  brand,
  brandHref = "/",
  brandLabel,
  items = [],
  navLabel = "Main",
  actions,
  linkComponent,
  fixed = false,
  className,
}: HeaderProps<C>) {
  const Link: LinkComponent = linkComponent ?? "a";
  return (
    <header
      className={cn(
        "z-50 flex items-center justify-between gap-6 border-b border-arcana-accent/10 bg-arcana-ink/80 px-6 py-4 backdrop-blur-sm",
        fixed && "fixed inset-x-0 top-0",
        className,
      )}
    >
      <Link
        href={brandHref}
        aria-label={brandLabel}
        className="focus-ring group flex items-center gap-2 rounded-sm font-serif text-xl tracking-wide text-arcana-parchment transition-colors hover:text-arcana-accent"
      >
        {brand}
      </Link>
      <div className="flex items-center gap-6">
        {items.length > 0 && (
          <nav aria-label={navLabel}>
            <ul className="flex items-center gap-6">
              {items.map((item) => (
                <li key={item.href}>
                  <NavLink {...(item.linkProps as Record<string, unknown> | undefined)} href={item.href} active={item.active} linkComponent={Link}>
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
