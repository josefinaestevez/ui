import type { Meta, StoryObj } from "@storybook/react-vite";
import { Spinner } from "./Spinner.js";

const meta = {
  title: "Components/Spinner",
  component: Spinner,
  args: { className: "text-arcana-accent" },
  // The visual tests also capture a frame of the animation, with and without reduced motion.
  tags: ["motion"],
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Large: Story = {
  args: { size: 48, label: "Calculating transits" },
};
