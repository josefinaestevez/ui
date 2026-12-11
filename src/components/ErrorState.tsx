import type { ReactNode } from "react";
import type { LinkComponent } from "../types.js";
import { cn } from "../utils/cn.js";
import { isPresent } from "../utils/isPresent.js";
import { Button } from "./Button.js";
import { buttonVariants } from "./buttonVariants.js";

export interface ErrorStateProps<C extends LinkComponent = "a"> {
  /** The page heading (the only `h1`), e.g. "Something went wrong". */
  title: ReactNode;
  /** What happened and what to do, in a `role="alert"` region. */
  message?: ReactNode;
  /** The retry button's text, e.g. "Try again". */
  retryLabel: ReactNode;
  /**
   * Called by the retry button. The app decides how to retry: Next's `reset` only re-renders on the
   * client, so to refetch server data use `unstable_retry` or `router.refresh()` before `reset()`.
   */
  onRetry: () => void;
  homeHref?: string;
  homeLabel: ReactNode;
  /** Router link to render, e.g. `next/link`. */
  linkComponent?: C;
  /** Extra links or actions, rendered under the buttons. */
  children?: ReactNode;
  className?: string;
}

/**
 * Presentational error-page content, laid out like `NotFound`: a heading, the message, a retry
 * button and a link home. Renders no landmark: the app layout supplies `main`. `onRetry` is a
 * function, so render it from a Client Component (Next's `error.tsx` already is one).
 */
export function ErrorState<C extends LinkComponent = "a">({
  title,
  message,
  retryLabel,
  onRetry,
  homeHref = "/",
  homeLabel,
  linkComponent,
  children,
  className,
}: ErrorStateProps<C>) {
  const Link: LinkComponent = linkComponent ?? "a";
  return (
    <div className={cn("mx-auto flex max-w-xl flex-col items-center gap-6 px-6 py-24 text-center", className)}>
      <h1 className="font-serif text-3xl text-arcana-parchment sm:text-4xl">{title}</h1>
      {isPresent(message) && (
        <div role="alert" className="font-sans text-base leading-relaxed text-arcana-mist">
          {message}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={onRetry}>{retryLabel}</Button>
        <Link href={homeHref} className={buttonVariants({ variant: "ghost" })}>
          {homeLabel}
        </Link>
      </div>
      {isPresent(children) && typeof children !== "boolean" ? (
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">{children}</div>
      ) : null}
    </div>
  );
}
