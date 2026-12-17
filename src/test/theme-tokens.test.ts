import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { themeTokens } from "../utils/cn.js";

// cn()'s tailwind-merge config must list every custom token in theme.css's @theme blocks, under
// its theme key, or classes using it are grouped wrongly (an unknown `text-*` or `shadow-*` is
// taken for a colour).
// Vitest runs from the package root (as in theme-contrast.test.ts); under jsdom, import.meta.url
// is not a file URL.
const css = readFileSync(resolve("src/styles/theme.css"), "utf8");

// Tailwind 4's theme namespaces, which are also tailwind-merge 3's theme keys. Longest first, so
// `--text-shadow-*` isn't read as a `--text-*` token.
const namespaces = [
  "breakpoint",
  "container",
  "font-weight",
  "text-shadow",
  "inset-shadow",
  "drop-shadow",
  "perspective",
  "tracking",
  "leading",
  "spacing",
  "animate",
  "aspect",
  "radius",
  "shadow",
  "color",
  "blur",
  "ease",
  "font",
  "text",
].sort((a, b) => b.length - a.length);

// Namespaces whose tokens here reuse Tailwind's default names, which tailwind-merge already knows.
const defaultNames: Record<string, string[]> = { font: ["serif", "sans", "mono"] };

/** The bodies of every `@theme` block (any options), nested blocks such as `@keyframes` included. */
function themeBlocks(source: string): string[] {
  const text = source.replace(/\/\*[\s\S]*?\*\//g, "");
  const blocks: string[] = [];
  for (const match of text.matchAll(/@theme\b[^{;]*\{/g)) {
    const start = match.index + match[0].length;
    let depth = 1;
    let i = start;
    for (; i < text.length && depth > 0; i++) {
      if (text[i] === "{") depth++;
      else if (text[i] === "}") depth--;
    }
    blocks.push(text.slice(start, i - 1));
  }
  return blocks;
}

/** `[namespace, name]` for each token; sub-variables like `--text-tiny--line-height` are skipped. */
function themeTokensIn(source: string): [namespace: string, name: string][] {
  const pattern = new RegExp(`(?:^|[;{\\s])--(${namespaces.join("|")})-([\\w-]+?)\\s*:`, "g");
  return themeBlocks(source).flatMap((block) =>
    [...block.matchAll(pattern)]
      .map((m): [string, string] => [m[1] ?? "", m[2] ?? ""])
      .filter(([, name]) => !name.includes("--"))
  );
}

describe("theme tokens", () => {
  const tokens = themeTokensIn(css);

  it("finds the tokens in theme.css", () => {
    expect(tokens).toContainEqual(["color", "surface"]);
    expect(tokens).toContainEqual(["color", "arcana-ink"]);
    expect(tokens).toContainEqual(["font", "display"]);
    expect(tokens).toContainEqual(["animate", "dialog-enter"]);
    expect(tokens).toContainEqual(["animate", "toast-enter"]);
  });

  it.each(tokens)("lists --%s-%s in cn()'s tailwind-merge config", (namespace, name) => {
    if (defaultNames[namespace]?.includes(name)) return;
    const listed = (themeTokens as Record<string, string[] | undefined>)[namespace];
    expect(listed, `add a "${namespace}" key to themeTokens in src/utils/cn.ts`).toBeDefined();
    expect(listed).toContain(name);
  });

  it("lists no token that theme.css doesn't declare", () => {
    const declared = new Set(tokens.map(([namespace, name]) => `${namespace}:${name}`));
    for (const [namespace, names] of Object.entries(themeTokens)) {
      for (const name of names) expect(declared).toContain(`${namespace}:${name}`);
    }
  });

  it("reads nested blocks, @theme options, hyphenated namespaces, comments and sub-variables", () => {
    const sample = `
      @theme static {
        --animate-shimmer: shimmer 2s infinite;
        @keyframes shimmer { from { opacity: 0 } to { opacity: 1 } }
        --color-arcana-gold: #d4af37;
        /* --color-arcana-old: #000; */
        --text-shadow-glow: 0 0 4px red;
        --text-tiny: 0.625rem;
        --text-tiny--line-height: 1rem;
      }
      :root { --color-not-theme: red; }
    `;
    expect(themeTokensIn(sample)).toEqual([
      ["animate", "shimmer"],
      ["color", "arcana-gold"],
      ["text-shadow", "glow"],
      ["text", "tiny"],
    ]);
  });
});
