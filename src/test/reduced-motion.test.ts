import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// The reduced-motion defaults in theme.css. Vitest runs from the package root.
const css = readFileSync(resolve(process.cwd(), "src/styles/theme.css"), "utf8");

function reducedMotionBlock(): string {
  const match = css.match(/@media \(prefers-reduced-motion: reduce\) \{\s*:root,\s*:host \{([^}]*)\}/);
  if (!match?.[1]) throw new Error("reduced-motion :root, :host block not found in theme.css");
  return match[1];
}

function keyframes(name: string): string {
  const match = css.match(new RegExp(`@keyframes ${name} \\{([\\s\\S]*?)\\n\\}`));
  if (!match?.[1]) throw new Error(`@keyframes ${name} not found in theme.css`);
  return match[1];
}

describe("theme.css under prefers-reduced-motion: reduce", () => {
  it("hides the floating particles", () => {
    const value = reducedMotionBlock().match(/--animate-float-down:\s*([\w-]+)[^;]*;/);
    expect(value?.[1]).toBe("float-down-hidden");
    expect(reducedMotionBlock()).toMatch(/--animate-float-down:[^;]*\bboth\b/);
    expect(keyframes("float-down-hidden")).toMatch(/from,\s*to\s*\{\s*visibility:\s*hidden;\s*\}/);
  });

  it("stops pulse-glow and turns card-enter into a fade", () => {
    expect(reducedMotionBlock()).toMatch(/--animate-pulse-glow:\s*none;/);
    expect(reducedMotionBlock()).toMatch(/--animate-card-enter:\s*card-fade\b/);
    expect(keyframes("card-fade")).not.toMatch(/transform/);
  });

  it("turns dialog-enter into a fade", () => {
    expect(reducedMotionBlock()).toMatch(/--animate-dialog-enter:\s*card-fade\b/);
  });

  it("turns toast-enter into a fade", () => {
    expect(reducedMotionBlock()).toMatch(/--animate-toast-enter:\s*card-fade\b/);
  });
});
