import type { Meta, StoryObj } from "@storybook/react-vite";
import { ErrorState } from "./ErrorState.js";
import { NavLink } from "./NavLink.js";

const meta = {
  title: "Components/ErrorState",
  component: ErrorState,
  parameters: { layout: "fullscreen" },
  args: {
    title: "Something went wrong",
    message: "This page didn't load. Try again, or go back to the start.",
    retryLabel: "Try again",
    onRetry: () => {},
    homeLabel: "Back to the start",
    homeHref: "#",
  },
} satisfies Meta<typeof ErrorState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithExtraLinks: Story = {
  args: { children: <NavLink href="#">Contact</NavLink> },
};
