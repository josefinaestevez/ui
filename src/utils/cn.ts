import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Teaches tailwind-merge the custom theme in `src/styles/theme.css`, so classes that use it are
 * grouped correctly. Keep this in sync with the `@theme` blocks there, putting each token under
 * its matching theme key. Non-colour tokens matter most: tailwind-merge treats any unknown
 * `text-*` or `shadow-*` as a colour, so a `--text-*` size or `--shadow-*` token must be listed
 * (under `text` / `shadow`) or it would replace the text or shadow colour. `theme-tokens.test.ts`
 * fails when a token in `theme.css` is missing here. Not part of the public API.
 */
export const themeTokens = {
  // `--color-*` roles and their deprecated `arcana-*` aliases (removed in 0.13.0; drop them here
  // too): bg-, text-, border-, ring-… colours (with or without an opacity modifier).
  color: [
    "surface",
    "text",
    "text-secondary",
    "text-muted",
    "accent",
    "danger",
    "arcana-ink",
    "arcana-parchment",
    "arcana-mist",
    "arcana-muted",
    "arcana-accent",
    "arcana-danger",
  ],
  // `--font-*` roles (`serif` and `sans` are Tailwind's own names, which tailwind-merge already knows).
  font: ["display", "text"],
  // `--animate-*`: without this, `animate-card-enter` would not replace `animate-spin`.
  animate: ["card-enter", "float-down", "pulse-glow", "dialog-enter", "toast-enter"],
  // `--radius-*`: so `shape="pill"` (`rounded-full`) replaces the default `rounded-button`.
  radius: ["button"],
};

const twMerge = extendTailwindMerge({ extend: { theme: themeTokens } });

/**
 * Joins class names like `clsx`, then resolves Tailwind conflicts so later classes win:
 * `cn("px-6 py-3", "px-4")` gives `"py-3 px-4"`. Components pass the caller's `className` last.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
