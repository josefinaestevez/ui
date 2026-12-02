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
  },
  initialGlobals: {
    backgrounds: { value: "ink" },
  },
};

export default preview;
