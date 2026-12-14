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
 * `<header>`, whose nav shows itself through `group-data-[menu-open]/header:` utilities. Escape,
 * a click outside the header or a click on one of the nav's links closes it.
 */
export function HeaderMenuButton({ label, controls }: HeaderMenuButtonProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const header = ref.current?.closest("header");
    header?.toggleAttribute("data-menu-open", open);
    if (!open || !header) return;
    function onPointer(event: PointerEvent) {
      if (!header!.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      ref.current?.focus();
    }
    function onClick(event: MouseEvent) {
      // A client-side route change can keep the header mounted, so a chosen link closes the menu.
      if ((event.target as Element).closest(`#${CSS.escape(controls)} a`)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    header.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
      header.removeEventListener("click", onClick);
    };
  }, [open, controls]);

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
