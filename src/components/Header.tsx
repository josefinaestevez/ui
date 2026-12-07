import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { LinkComponent } from "../types.js";
import { NavLink } from "./NavLink.js";
import { cn } from "../utils/cn.js";
import { linkKeys } from "../utils/linkKeys.js";

export interface HeaderNavItem<C extends LinkComponent = "a"> {
  href: string;
  label: ReactNode;
  active?: boolean;
  /** Extra props for the link component, e.g. `{ prefetch: false }` for `next/link`. */
  linkProps?: Partial<Omit<ComponentPropsWithoutRef<C>, "href" | "className" | "children" | "key">>;
}

export interface HeaderProps<C extends LinkComponent = "a"> {
  brand: ReactNode;
  brandHref?: string;
  brandLabel?: string;
  /** Inferred from `linkComponent` only, so a `HeaderNavItem[]` (`<"a">`) still type-checks. */
  items?: HeaderNavItem<NoInfer<C>>[];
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
  const keys = linkKeys(items.map((item) => item.href));
  return (
    <header
      className={cn(
        // Below `sm` the nav moves to its own full-width row under the brand and actions, so
        // three items and an action fit at 320px without squeezing or wrapping a label.
        "z-50 flex flex-wrap items-center gap-x-3 border-b border-arcana-accent/10 bg-arcana-ink/80 px-4 py-1.5 backdrop-blur-sm sm:flex-nowrap sm:gap-x-6 sm:px-6",
        fixed && "fixed inset-x-0 top-0",
        className
      )}
    >
      <Link
        href={brandHref}
        aria-label={brandLabel}
        className="focus-ring group mr-auto flex min-h-11 shrink-0 items-center gap-2 rounded-sm font-serif text-xl tracking-wide text-arcana-parchment transition-colors hover:text-arcana-accent"
      >
        {brand}
      </Link>
      {items.length > 0 && (
        // The DOM (and tab) order stays brand, nav, actions at every width; only the visual
        // row changes below `sm`. Scrolls sideways only as a last resort (e.g. long translated
        // labels), so the page itself never overflows.
        <nav aria-label={navLabel} className="order-last w-full overflow-x-auto sm:order-none sm:w-auto">
          {/* p-1 keeps the links' focus ring (2px offset + 2px ring) inside the scroll container's clip. */}
          <ul className="flex items-center gap-5 p-1 sm:gap-6">
            {items.map((item, index) => (
              <li key={keys[index]} className="shrink-0">
                <NavLink
                  // className is typed out of linkProps; drop it here too, as Footer does.
                  {...(item.linkProps as Record<string, unknown> | undefined)}
                  className={undefined}
                  href={item.href}
                  active={item.active}
                  linkComponent={Link}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {actions != null && typeof actions !== "boolean" ? (
        <div className="flex shrink-0 items-center gap-3 sm:gap-6">{actions}</div>
      ) : null}
    </header>
  );
}
