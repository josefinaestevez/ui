import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { themeTokens } from "../utils/cn.js";

// cn()'s tailwind-merge config must list every custom token in theme.css's @theme blocks, under
// its theme key, or classes using it are grouped wrongly (an unknown `text-*` or `shadow-*` is
// taken for a colour). Vitest runs from the package root.
const css = readFileSync(resolve("src/styles/theme.css"), "utf8");

// Theme namespaces whose tokens here only reuse Tailwind's default names, which tailwind-merge
// already knows (`font-serif`, `font-sans`).
const defaultNames: Record<string, string[]> = { font: ["serif", "sans", "mono"] };

function declaredTokens(): [namespace: string, name: string][] {
  const blocks = [...css.matchAll(/@theme(?:\s+inline)?\s*\{([^}]*)\}/g)].map((m) => m[1] ?? "");
  expect(blocks.length).toBeGreaterThan(0);
  return blocks.flatMap((block) =>
    [...block.matchAll(/--([a-z]+)-([\w-]+)\s*:/g)].map((m): [string, string] => [m[1] ?? "", m[2] ?? ""])
  );
}

describe("theme tokens", () => {
  const tokens = declaredTokens();

  it.each(tokens)("lists --%s-%s in cn()'s tailwind-merge config", (namespace, name) => {
    if (defaultNames[namespace]?.includes(name)) return;
    const listed = (themeTokens as Record<string, string[] | undefined>)[namespace];
    expect(listed, `add a "${namespace}" key to themeTokens in src/utils/cn.ts`).toBeDefined();
    expect(listed).toContain(name);
  });

  it("lists no token that theme.css doesn't declare", () => {
    const declared = new Set(tokens.map(([namespace, name]) => `${namespace}-${name}`));
    for (const [namespace, names] of Object.entries(themeTokens)) {
      for (const name of names) expect(declared).toContain(`${namespace}-${name}`);
    }
  });
});
