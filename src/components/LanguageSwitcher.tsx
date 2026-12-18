"use client";

import { Fragment } from "react";
import { cn } from "../utils/cn.js";

export interface Language<T extends string = string> {
  code: T;
  label: string;
  name: string;
}

export interface LanguageSwitcherProps<T extends string = string> {
  languages: readonly Language<T>[];
  value: T;
  onChange: (code: T) => void;
  label?: string;
  /**
   * `buttons` (default): one button per language, side by side.
   * `compact`: a globe and the current language's `label`, opening the device's own list of language `name`s
   * (a native `<select>`), for a footer that has to fit one line on a phone.
   */
  variant?: "buttons" | "compact";
  className?: string;
}

function startsWithWord(text: string, prefix: string) {
  const next = text.charAt(prefix.length);
  return text.toLowerCase().startsWith(prefix.toLowerCase()) && !/[\p{L}\p{N}]/u.test(next);
}

export function LanguageSwitcher<T extends string>({
  languages,
  value,
  onChange,
  label = "Language",
  variant = "buttons",
  className,
}: LanguageSwitcherProps<T>) {
  if (variant === "compact") {
    const current = languages.find(({ code }) => code === value);
    return (
      // The select covers the visible globe and code, transparent, so a tap or click opens the device's own list
      // and screen readers hear a combo box named by `label` with the current language's name.
      <div
        className={cn(
          // The select is invisible, so the ring goes around the whole control, as the shared focus-ring draws it,
          // with its transparent outline for forced-colors mode, where box-shadow rings are dropped.
          "relative inline-flex min-h-11 min-w-11 items-center gap-1.5 rounded-sm font-text text-xs tracking-widest text-text-muted transition-colors hover:text-text-secondary has-[select:focus-visible]:ring-2 has-[select:focus-visible]:ring-accent has-[select:focus-visible]:ring-offset-2 has-[select:focus-visible]:ring-offset-surface has-[select:focus-visible]:outline-hidden",
          className
        )}
      >
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          className="size-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        >
          <circle cx="8" cy="8" r="6.5" />
          <path d="M1.5 8h13M8 1.5c1.8 1.8 2.7 4 2.7 6.5S9.8 12.7 8 14.5M8 1.5C6.2 3.3 5.3 5.5 5.3 8s.9 4.7 2.7 6.5" />
        </svg>
        <span aria-hidden>{current?.label ?? value}</span>
        <select
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value as T)}
          // 16px so iOS Safari doesn't zoom in on focus; the surface and text colours are for the list a desktop
          // browser draws from them. None of it shows on the invisible select.
          className="absolute inset-0 size-full cursor-pointer appearance-none bg-surface text-base text-text opacity-0 outline-hidden"
        >
          {languages.map(({ code, name }) => (
            <option key={code} value={code} lang={code}>
              {name}
            </option>
          ))}
        </select>
      </div>
    );
  }
  return (
    <div role="group" aria-label={label} className={cn("flex items-center gap-2", className)}>
      {languages.map(({ code, label: short, name }, i) => {
        // Hidden text completing the accessible name so it starts with the visible text:
        // "EN" gives "EN English"; "English" gives "English (US)" rather than repeating it.
        const hidden = startsWithWord(name, short) ? name.slice(short.length).trim() : name;
        return (
          <Fragment key={code}>
            {i > 0 && (
              <span aria-hidden className="text-xs text-text-secondary/20">
                |
              </span>
            )}
            <button
              type="button"
              lang={code}
              aria-pressed={code === value}
              onClick={() => onChange(code)}
              className={cn(
                "inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm font-text text-xs tracking-widest transition-colors focus-ring",
                code === value ? "text-accent" : "text-text-muted hover:text-text-secondary"
              )}
            >
              {short}
              {hidden && (
                <>
                  {" "}
                  <span className="sr-only">{hidden}</span>
                </>
              )}
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}
