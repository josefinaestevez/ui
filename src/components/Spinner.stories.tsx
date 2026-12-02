import type { Meta, StoryObj } from "@storybook/react-vite";
import { Spinner } from "./Spinner.js";

const meta = {
  title: "Components/Spinner",
  component: Spinner,
  args: { className: "text-arcana-accent" },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Large: Story = { args: { size: 48, label: "Calculating transits" } };
