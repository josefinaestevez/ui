"use client";

import { clsx } from "clsx";
import { Fragment } from "react";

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

export function LanguageSwitcher<T extends string>({
  languages,
  value,
  onChange,
  label = "Language",
  className,
}: LanguageSwitcherProps<T>) {
  return (
    <div role="group" aria-label={label} className={clsx("flex items-center gap-1", className)}>
      {languages.map(({ code, label: short, name }, i) => (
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
            className={clsx(
              "rounded-sm font-sans text-xs tracking-widest transition-colors focus-ring",
              code === value ? "text-arcana-accent" : "text-arcana-mist/80 hover:text-arcana-mist",
            )}
          >
            {/* The accessible name starts with the visible text (e.g. "EN English"). */}
            {short}
            {name !== short && (
              <>
                {" "}
                <span className="sr-only">{name}</span>
              </>
            )}
          </button>
        </Fragment>
      ))}
    </div>
  );
}
