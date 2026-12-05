import { fileURLToPath } from "node:url";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { configDefaults, defineConfig } from "vitest/config";

const browserTests = ["src/test/browser/**/*.test.{ts,tsx}"];

// Headless Chromium through Playwright, shared by the projects that need a real browser
// (real CSS, layout, focus and key presses). A function: Vitest mutates `instances`.
const browser = () => ({
  enabled: true,
  headless: true,
  provider: playwright(),
  instances: [{ browser: "chromium" as const }],
});

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    projects: [
      // Unit tests: Testing Library in jsdom, no CSS (`npm test`).
      {
        extends: true,
        test: {
          name: "unit",
          include: ["src/**/*.test.{ts,tsx}"],
          exclude: [...configDefaults.exclude, ...browserTests],
          environment: "jsdom",
          globals: true,
          setupFiles: ["./src/test/setup.ts"],
          css: false,
        },
      },
      // Every story as a test in Chromium with the real theme and fonts: it must render,
      // pass axe (`a11y.test: "error"` in .storybook/preview.ts) and its `play` function.
      {
        extends: true,
        plugins: [storybookTest({ configDir: fileURLToPath(new URL("./.storybook", import.meta.url)) })],
        test: { name: "storybook", browser: browser() },
      },
      // src/test/browser/: tests that need a real browser, e.g. real key presses.
      {
        extends: true,
        test: {
          name: "browser",
          include: browserTests,
          globals: true,
          setupFiles: ["./src/test/setup.ts"],
          browser: browser(),
        },
      },
    ],
    // `npm run test:coverage`; CI fails below the thresholds. Every file is at 100% today; the
    // thresholds leave a little room for a guard branch that jsdom can't reach.
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.stories.tsx", "src/**/*.test.{ts,tsx}", "src/docs/**", "src/test/**"],
      reporter: ["text", "html"],
      thresholds: {
        lines: 95,
        statements: 95,
        functions: 95,
        branches: 90,
      },
    },
  },
});
