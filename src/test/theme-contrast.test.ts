import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// WCAG 2.x contrast checks for the text tokens in theme.css. Surfaces are the ones the
// components draw text on: the ink page, the accent tints used by Card (accent/5) and the
// ghost Button hover (accent/10), and the danger Button hover (danger/10).
// Vitest runs from the package root.
const css = readFileSync(
  resolve(process.cwd(), "src/styles/theme.css"),
  "utf8"
);

function token(name: string): string {
  const match = css.match(
    new RegExp(`--color-arcana-${name}:\\s*(#[0-9a-f]{6})`, "i")
  );
  if (!match?.[1])
    throw new Error(`--color-arcana-${name} not found in theme.css`);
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

const ink = token("ink");
const accent = token("accent");
const danger = token("danger");
const surfaces = {
  ink,
  "accent/5 on ink": mix(accent, ink, 0.05),
  "accent/10 on ink": mix(accent, ink, 0.1),
  "danger/10 on ink": mix(danger, ink, 0.1),
};

describe("theme contrast", () => {
  it.each(["parchment", "accent", "mist", "muted", "danger"])(
    "arcana-%s meets WCAG AA (4.5:1) on every surface",
    (name) => {
      const color = token(name);
      for (const [surface, background] of Object.entries(surfaces)) {
        expect(
          contrast(color, background),
          `${name} on ${surface}`
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  );

  it("keeps ink readable on the accent (primary Button text)", () => {
    expect(contrast(token("ink"), accent)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps the TextField border at 3:1 on ink (WCAG 1.4.11 non-text contrast)", () => {
    // `border-arcana-accent/60` at rest and `border-arcana-danger` when invalid.
    expect(contrast(mix(accent, ink, 0.6), ink)).toBeGreaterThanOrEqual(3);
    expect(contrast(danger, ink)).toBeGreaterThanOrEqual(3);
  });

  it("keeps muted dimmer than mist, so it reads as a step down", () => {
    expect(luminance(token("muted"))).toBeLessThan(luminance(token("mist")));
  });
});
