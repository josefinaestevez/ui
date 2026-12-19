"use client";

import { useEffect, useRef, useState } from "react";

export interface HeaderMenuButtonProps {
  label: string;
  /** The id of the nav it shows and hides. */
  controls: string;
}

/**
 * The phone menu button of `Header`, its only client code, so `Header` still renders in Server
 * Components (with `next/link` passed from one). It sets `data-menu-open` on the enclosing
 * `<header>`, whose nav shows itself through `group-data-[menu-open]/header:` utilities. Escape
 * inside the header, a click or focus moving outside it, a click on any of its links, Back/Forward
 * and the button being hidden (from `sm` up) close it.
 */
export function HeaderMenuButton({ label, controls }: HeaderMenuButtonProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const header = ref.current?.closest("header");
    if (!open || !header) return;
    header.setAttribute("data-menu-open", "");
    const close = () => setOpen(false);
    function onPointer(event: PointerEvent) {
      if (!header!.contains(event.target as Node)) close();
    }
    function onFocusOut(event: FocusEvent) {
      // Tab (or a click) moving focus out of the header closes it; focus leaving the page doesn't.
      if (event.relatedTarget && !header!.contains(event.relatedTarget as Node)) close();
    }
    function onKey(event: KeyboardEvent) {
      // Only an Escape inside the header that nothing has handled yet (on document, so it runs after
      // React's own handlers, which listen on the app's root).
      if (event.key !== "Escape" || event.defaultPrevented || !header!.contains(event.target as Node)) return;
      close();
      ref.current?.focus();
    }
    function onClick(event: MouseEvent) {
      // A client-side route change can keep the header mounted, so any link in it closes the menu.
      if ((event.target as Element).closest("a")) close();
    }
    // From `sm` up the button is hidden and the nav always shows, so nothing is left to close it.
    // Watches the button itself rather than a media query, so it follows the app's `--breakpoint-sm`
    // and anything else that hides it: a hidden button's box is 0×0 (ResizeObserver), and the
    // window's resize covers browsers without ResizeObserver.
    function closeIfHidden() {
      if (ref.current && getComputedStyle(ref.current).display === "none") close();
    }
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(closeIfHidden);
    if (ref.current) observer?.observe(ref.current);
    document.addEventListener("pointerdown", onPointer);
    header.addEventListener("focusout", onFocusOut);
    document.addEventListener("keydown", onKey);
    header.addEventListener("click", onClick);
    window.addEventListener("popstate", close);
    window.addEventListener("resize", closeIfHidden);
    return () => {
      header.removeAttribute("data-menu-open");
      document.removeEventListener("pointerdown", onPointer);
      header.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("keydown", onKey);
      header.removeEventListener("click", onClick);
      window.removeEventListener("popstate", close);
      window.removeEventListener("resize", closeIfHidden);
      observer?.disconnect();
    };
  }, [open]);

  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-expanded={open}
      aria-controls={controls}
      onClick={() => setOpen(!open)}
      // Before the nav in the DOM, so Tab goes from the button into the opened links; `order-1`
      // shows it after the actions, at the end of the row.
      className="focus-ring order-1 -mr-2 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-sm text-text-secondary transition-colors hover:text-text sm:hidden"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      >
        {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
      </svg>
    </button>
  );
}
