import { cpSync } from "node:fs";
import { defineConfig } from "tsup";

export default defineConfig({
  entry: [
    "src/**/*.{ts,tsx}",
    "!src/**/*.{test,stories}.{ts,tsx}",
    "!src/test/**",
    "!src/docs/**",
  ],
  format: "esm",
  bundle: false,
  dts: true,
  clean: true,
  target: "es2022",
  outDir: "dist",
  onSuccess: async () => {
    cpSync("src/styles", "dist", { recursive: true });
  },
});
