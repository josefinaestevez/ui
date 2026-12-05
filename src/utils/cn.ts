import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Teaches tailwind-merge the custom theme in `src/styles/theme.css`, so classes that use it are
 * grouped correctly. Keep this in sync with the `@theme` blocks there.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      // `--color-arcana-*`: bg-, text-, border-, ring-… colours (with or without an opacity modifier).
      color: ["arcana-accent", "arcana-ink", "arcana-parchment", "arcana-mist"],
      // `--animate-*`: without this, `animate-card-enter` would not replace `animate-spin`.
      animate: ["card-enter", "float-down", "pulse-glow"],
    },
  },
});

/**
 * Joins class names like `clsx`, then resolves Tailwind conflicts so later classes win:
 * `cn("px-6 py-3", "px-4")` gives `"py-3 px-4"`. Components pass the caller's `className` last.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
