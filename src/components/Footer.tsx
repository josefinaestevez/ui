import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { LinkComponent } from "../types.js";
import { cn } from "../utils/cn.js";
import { linkKeys } from "../utils/linkKeys.js";

export interface FooterLink<C extends LinkComponent = "a"> {
  href: string;
  label: ReactNode;
  /** Extra props for the link component, e.g. `{ prefetch: false }` for `next/link`. */
  linkProps?: Partial<Omit<ComponentPropsWithoutRef<C>, "href" | "className" | "children" | "key">>;
}

export interface FooterProps<C extends LinkComponent = "a"> {
  children?: ReactNode;
  /** Inferred from `linkComponent` only, so a `FooterLink[]` (`<"a">`) still type-checks. */
  links?: readonly FooterLink<NoInfer<C>>[];
  /** Router link to render, e.g. `next/link`. `linkProps` on each link are typed from it. */
  linkComponent?: C;
  fixed?: boolean;
  /** Merged last. The padding and gap are 16px on phones and 24px from `sm` up, so override both (`px-8 sm:px-8`). */
  className?: string;
}

// A step smaller than the body's text-xs, with less tracking, so the links and a compact language switcher fit one
// line on a phone.
const linkClass =
  "inline-flex min-h-11 items-center rounded-sm font-text text-[0.6875rem] uppercase tracking-wider transition-colors hover:text-text-secondary focus-ring";

export function Footer<C extends LinkComponent = "a">({
  children,
  links = [],
  linkComponent,
  fixed = false,
  className,
}: FooterProps<C>) {
  const Link: LinkComponent = linkComponent ?? "a";
  const keys = linkKeys(links.map((link) => link.href));
  return (
    <footer
      className={cn(
        "z-50 flex flex-wrap items-center justify-between gap-x-4 border-t border-accent/10 bg-surface/80 px-4 py-2 text-text-muted backdrop-blur-sm sm:gap-x-6 sm:px-6",
        fixed && "fixed inset-x-0 bottom-0",
        className
      )}
    >
      <div className="flex min-h-11 items-center gap-6">{children}</div>
      <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-6">
        {links.map((link, index) => (
          <Link
            {...(link.linkProps as Record<string, unknown> | undefined)}
            key={keys[index]}
            href={link.href}
            className={linkClass}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </footer>
  );
}
