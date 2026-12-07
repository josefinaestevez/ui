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
  className?: string;
}

const linkClass =
  "inline-flex min-h-11 items-center rounded-sm font-sans text-xs uppercase tracking-widest transition-colors hover:text-arcana-mist focus-ring";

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
        "z-50 flex flex-wrap items-center justify-between gap-x-6 border-t border-arcana-accent/10 bg-arcana-ink/80 px-6 py-2 text-arcana-muted backdrop-blur-sm",
        fixed && "fixed inset-x-0 bottom-0",
        className
      )}
    >
      <div className="flex min-h-11 items-center gap-6">{children}</div>
      <div className="flex flex-wrap items-center gap-x-6">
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
