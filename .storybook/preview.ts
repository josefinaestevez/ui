import type { Preview } from "@storybook/react-vite";
import "./preview.css";

const preview: Preview = {
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    backgrounds: {
      options: {
        ink: { name: "Ink", value: "#0d0d0f" },
        parchment: { name: "Parchment", value: "#f5ecd7" },
      },
    },
    docs: {
      backgrounds: { value: "#0d0d0f" },
    },
    // axe runs on every story; "error" makes any violation fail its story test
    // (in Storybook and in `npm run test:stories`), not just show in the panel.
    a11y: { test: "error" },
  },
  initialGlobals: {
    backgrounds: { value: "ink" },
  },
};

export default preview;
