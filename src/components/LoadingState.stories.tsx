import type { Meta, StoryObj } from "@storybook/react-vite";
import { LoadingState } from "./LoadingState.js";

const meta = {
  title: "Components/LoadingState",
  component: LoadingState,
  parameters: { layout: "padded" },
  args: { label: "Calculating your chart…" },
  // The visual tests also capture a frame of the animation, with and without reduced motion.
  tags: ["motion"],
} satisfies Meta<typeof LoadingState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Inside a section: a smaller spinner and less room. */
export const Compact: Story = {
  args: { label: "Loading your journal…", size: 24, className: "py-6" },
};
