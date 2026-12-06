import type { Meta, StoryObj } from "@storybook/react-vite";
import { NavLink } from "./NavLink.js";
import { NotFound } from "./NotFound.js";

const meta = {
  title: "Components/NotFound",
  component: NotFound,
  parameters: { layout: "fullscreen" },
  args: {
    title: "This page is not in the deck",
    message: "The page you are looking for has moved or never existed.",
    homeLabel: "Back to the start",
    homeHref: "#",
  },
} satisfies Meta<typeof NotFound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithExtraLinks: Story = {
  args: {
    children: (
      <>
        <NavLink href="#">Journal</NavLink>
        <NavLink href="#">Contact</NavLink>
      </>
    ),
  },
};

export const CustomCode: Story = {
  args: { code: "500", title: "Something went wrong" },
};
