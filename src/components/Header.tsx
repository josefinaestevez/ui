import { useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { HeaderMenuButton } from "./HeaderMenuButton.js";
import type { LinkComponent } from "../types.js";
import { NavLink } from "./NavLink.js";
import { cn } from "../utils/cn.js";
import { isPresent } from "../utils/isPresent.js";
import { linkKeys } from "../utils/linkKeys.js";

export interface HeaderNavItem<C extends LinkComponent = "a"> {
  href: string;
  label: ReactNode;
  active?: boolean;
  /**
   * Shown only below `sm` (in the menu, with `menuLabel`): for links that the page shows elsewhere on
   * wider screens, such as the footer's, but that a phone user would look for in the menu.
   */
  menuOnly?: boolean;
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
  /**
   * Collapses the nav behind a menu button below `sm`, labelled with this text (e.g. "Menu",
   * or "Menú" in Spanish). Without it the nav takes its own scrollable row on phones.
   */
  menuLabel?: string;
  /**
   * Shown only in the phone menu (with `menuLabel`), after the links: for controls that wider screens
   * show in `actions`, such as an account section with the signed-in email, its links and a sign-out
   * button, so a phone has one menu instead of two. Hide the matching control in `actions` below `sm`
   * yourself (e.g. `hidden sm:block`). With it, the menu button shows even without `items`. A link in it closes the
   * menu like the nav links; a button doesn't (so it can show its own result, such as a failed sign-out), so close or
   * leave the page from its handler.
   */
  menuContent?: ReactNode;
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
  menuLabel,
  menuContent,
  actions,
  linkComponent,
  fixed = false,
  className,
}: HeaderProps<C>) {
  const Link: LinkComponent = linkComponent ?? "a";
  const keys = linkKeys(items.map((item) => item.href));
  const hasMenuContent = menuLabel != null && isPresent(menuContent) && typeof menuContent !== "boolean";
  const collapsible = menuLabel != null && (items.length > 0 || hasMenuContent);
  // Nothing for the wide nav to show when every item is menu-only (or there are none).
  const wideNavEmpty = items.every((item) => item.menuOnly);
  // useId also runs in Server Components, so Header stays usable there.
  const navId = useId();

  return (
    <header
      className={cn(
        // Below `sm` the nav moves to its own full-width row under the brand and actions, so
        // three items and an action fit at 320px without squeezing or wrapping a label. With
        // `menuLabel` that row is a menu, shown only while the button is open.
        "group/header z-50 flex flex-wrap items-center gap-x-3 border-b border-accent/10 bg-surface/80 px-4 py-1.5 backdrop-blur-sm sm:flex-nowrap sm:gap-x-6 sm:px-6",
        fixed && "fixed inset-x-0 top-0",
        className
      )}
    >
      <Link
        href={brandHref}
        aria-label={brandLabel}
        className="focus-ring group mr-auto flex min-h-11 shrink-0 items-center gap-2 rounded-sm font-display text-xl tracking-wide text-text transition-colors hover:text-accent"
      >
        {brand}
      </Link>
      {collapsible && <HeaderMenuButton label={menuLabel} controls={navId} />}
      {(items.length > 0 || hasMenuContent) && (
        // The DOM (and tab) order stays brand, (menu button,) nav, actions at every width; only
        // the visual row changes below `sm`. Scrolls sideways only as a last resort (e.g. long translated
        // labels), so the page itself never overflows.
        <nav
          id={collapsible ? navId : undefined}
          aria-label={navLabel}
          className={cn(
            "order-last w-full overflow-x-auto sm:order-none sm:block sm:w-auto",
            // Opened by HeaderMenuButton, which sets data-menu-open on the header.
            collapsible &&
              "hidden border-t border-accent/10 py-2 group-data-[menu-open]/header:block sm:border-t-0 sm:py-0",
            // The button closes the menu when the screen widens past sm, so sm:hidden is enough here.
            collapsible && wideNavEmpty && "sm:hidden"
          )}
        >
          {/* p-1 keeps the links' focus ring (2px offset + 2px ring) inside the scroll container's clip. */}
          {items.length > 0 && (
            <ul
              className={cn(
                "flex items-center gap-5 p-1 sm:gap-6",
                collapsible && "flex-col items-stretch gap-0 sm:flex-row sm:items-center sm:gap-6"
              )}
            >
              {items.map((item, index) => (
                <li key={keys[index]} className={cn("shrink-0", item.menuOnly && "sm:hidden")}>
                  <NavLink
                    // className is typed out of linkProps; drop it here too, as Footer does.
                    {...(item.linkProps as Record<string, unknown> | undefined)}
                    className={collapsible ? "w-full sm:w-auto" : undefined}
                    href={item.href}
                    active={item.active}
                    linkComponent={Link}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          )}
          {hasMenuContent && (
            <div className={cn("p-1 sm:hidden", items.length > 0 && "mt-1 border-t border-accent/10 pt-2")}>
              {menuContent}
            </div>
          )}
        </nav>
      )}
      {actions != null && typeof actions !== "boolean" ? (
        <div className="flex shrink-0 items-center gap-3 sm:gap-6">{actions}</div>
      ) : null}
    </header>
  );
}
