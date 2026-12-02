import type { Meta, StoryObj } from "@storybook/react-vite";
import { NavLink } from "./NavLink.js";

const meta = {
  title: "Components/NavLink",
  component: NavLink,
  args: { href: "#", children: "The Tarot" },
} satisfies Meta<typeof NavLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Active: Story = { args: { active: true } };
