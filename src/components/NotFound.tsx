import type { ReactNode } from "react";
import type { LinkComponent } from "../types.js";
import { cn } from "../utils/cn.js";
import { isPresent } from "../utils/isPresent.js";
import { buttonVariants } from "./buttonVariants.js";

export interface NotFoundProps<C extends LinkComponent = "a"> {
  /** The page heading (the only `h1`), e.g. "Page not found". */
  title: ReactNode;
  /** Supporting copy under the heading. */
  message?: ReactNode;
  /** Large status code shown above the title. Decorative: hidden from assistive technology. */
  code?: ReactNode;
  homeHref?: string;
  homeLabel: ReactNode;
  /** Router link to render, e.g. `next/link`. */
  linkComponent?: C;
  /** Extra links or actions, rendered under the home link. */
  children?: ReactNode;
  className?: string;
}

/**
 * Presentational 404 content. Renders no landmark: the app layout supplies `main`.
 */
export function NotFound<C extends LinkComponent = "a">({
  title,
  message,
  code = "404",
  homeHref = "/",
  homeLabel,
  linkComponent,
  children,
  className,
}: NotFoundProps<C>) {
  const Link: LinkComponent = linkComponent ?? "a";
  return (
    <div className={cn("mx-auto flex max-w-xl flex-col items-center gap-6 px-6 py-24 text-center", className)}>
      {isPresent(code) && (
        <p aria-hidden="true" className="font-display text-7xl tracking-wide text-accent sm:text-8xl">
          {code}
        </p>
      )}
      <h1 className="display-title sm:text-4xl">{title}</h1>
      {isPresent(message) && <p className="font-text text-base leading-relaxed text-text-secondary">{message}</p>}
      <Link href={homeHref} className={buttonVariants()}>
        {homeLabel}
      </Link>
      {isPresent(children) && typeof children !== "boolean" ? (
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">{children}</div>
      ) : null}
    </div>
  );
}
