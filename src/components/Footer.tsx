import { useId, type ReactNode } from "react";
import type { LinkComponent } from "../types.js";
import { cn } from "../utils/cn.js";

export interface FooterLink {
  href: string;
  label: ReactNode;
}

export const MORE_BY_JOSEFINA = [
  { href: "https://veyra-one.vercel.app", label: "Veyra" },
  { href: "https://phase-sandy.vercel.app", label: "Phase" },
  { href: "https://jochimusica.netlify.app", label: "JOCHI" },
] as const satisfies readonly FooterLink[];

export interface FooterProps {
  children?: ReactNode;
  links?: readonly FooterLink[];
  moreBy?: readonly FooterLink[];
  moreByLabel?: string;
  linkComponent?: LinkComponent;
  fixed?: boolean;
  className?: string;
}

const linkClass =
  "inline-flex min-h-11 items-center rounded-sm font-sans text-xs uppercase tracking-widest transition-colors hover:text-arcana-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arcana-accent/60";

export function Footer({
  children,
  links = [],
  moreBy = [],
  moreByLabel = "More by Josefina",
  linkComponent: Link = "a",
  fixed = false,
  className,
}: FooterProps) {
  const moreById = useId();
  return (
    <footer
      className={cn(
        "z-50 flex flex-wrap items-center justify-between gap-x-6 border-t border-arcana-accent/10 bg-arcana-ink/80 px-6 py-2 text-arcana-muted backdrop-blur-sm",
        fixed && "fixed inset-x-0 bottom-0",
        className,
      )}
    >
      <div className="flex min-h-11 items-center gap-6">{children}</div>
      <div className="flex flex-wrap items-center gap-x-6">
        {moreBy.length > 0 && (
          <nav aria-labelledby={moreById} className="flex items-center gap-3">
            <span id={moreById} className="font-sans text-xs text-arcana-muted">{moreByLabel}</span>
            <ul className="flex items-center gap-3">
              {moreBy.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className={linkClass}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {links.map((link) => (
          <Link key={link.href} href={link.href} className={linkClass}>
            {link.label}
          </Link>
        ))}
      </div>
    </footer>
  );
}
