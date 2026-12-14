import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// WCAG 2.x contrast checks for the default colour roles in theme.css. Surfaces are the ones the
// components draw text on: the page surface, the accent tints used by Card (accent/5) and the
// ghost Button hover (accent/10), and the danger Button hover (danger/10).
// Vitest runs from the package root.
const css = readFileSync(resolve(process.cwd(), "src/styles/theme.css"), "utf8");

function token(name: string): string {
  const match = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, "i"));
  if (!match?.[1]) throw new Error(`--color-${name} not found in theme.css`);
  return match[1];
}

function rgb(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

// Alpha-composites `color` at `alpha` over `background`, like Tailwind's `color/NN` modifier.
function mix(color: string, background: string, alpha: number): string {
  const bg = rgb(background);
  return `#${rgb(color)
    .map((c, i) =>
      Math.round(c * alpha + bg[i]! * (1 - alpha))
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
}

function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

const surface = token("surface");
const accent = token("accent");
const danger = token("danger");
const surfaces = {
  surface,
  "accent/5 on surface": mix(accent, surface, 0.05),
  "accent/10 on surface": mix(accent, surface, 0.1),
  "danger/10 on surface": mix(danger, surface, 0.1),
};

describe("theme contrast", () => {
  it.each(["text", "accent", "text-secondary", "text-muted", "danger"])(
    "%s meets WCAG AA (4.5:1) on every surface",
    (name) => {
      const color = token(name);
      for (const [surface, background] of Object.entries(surfaces)) {
        expect(contrast(color, background), `${name} on ${surface}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  );

  it("keeps surface readable on the accent (primary Button text)", () => {
    expect(contrast(surface, accent)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps the TextField border at 3:1 on surface (WCAG 1.4.11 non-text contrast)", () => {
    // `border-accent/60` at rest and `border-danger` when invalid.
    expect(contrast(mix(accent, surface, 0.6), surface)).toBeGreaterThanOrEqual(3);
    expect(contrast(danger, surface)).toBeGreaterThanOrEqual(3);
  });

  it("keeps text-muted dimmer than text-secondary, so it reads as a step down", () => {
    expect(luminance(token("text-muted"))).toBeLessThan(luminance(token("text-secondary")));
  });

  it("keeps every deprecated arcana name as an alias of its role", () => {
    const aliases = {
      ink: "surface",
      parchment: "text",
      mist: "text-secondary",
      muted: "text-muted",
      accent: "accent",
      danger: "danger",
    };
    for (const [old, role] of Object.entries(aliases)) {
      expect(css).toMatch(new RegExp(`--color-arcana-${old}:\\s*var\\(--color-${role}\\);`));
    }
  });
});
