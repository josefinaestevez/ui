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
  className?: string;
}

function startsWithWord(text: string, prefix: string) {
  const next = text.charAt(prefix.length);
  return (
    text.toLowerCase().startsWith(prefix.toLowerCase()) &&
    !/[\p{L}\p{N}]/u.test(next)
  );
}

export function LanguageSwitcher<T extends string>({
  languages,
  value,
  onChange,
  label = "Language",
  className,
}: LanguageSwitcherProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex items-center gap-2", className)}
    >
      {languages.map(({ code, label: short, name }, i) => {
        // Hidden text completing the accessible name so it starts with the visible text:
        // "EN" gives "EN English"; "English" gives "English (US)" rather than repeating it.
        const hidden = startsWithWord(name, short)
          ? name.slice(short.length).trim()
          : name;
        return (
          <Fragment key={code}>
            {i > 0 && (
              <span aria-hidden className="text-xs text-arcana-mist/20">
                |
              </span>
            )}
            <button
              type="button"
              lang={code}
              aria-pressed={code === value}
              onClick={() => onChange(code)}
              className={cn(
                "inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm font-sans text-xs tracking-widest transition-colors focus-ring",
                code === value
                  ? "text-arcana-accent"
                  : "text-arcana-muted hover:text-arcana-mist"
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
