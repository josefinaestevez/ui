import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button.js";
import { Header } from "./Header.js";

const brand = (
  <>
    <span aria-hidden className="text-lg text-arcana-accent/60 group-hover:text-arcana-accent">
      ✦
    </span>
    Veyra
  </>
);

const meta = {
  title: "Components/Header",
  component: Header,
  parameters: { layout: "fullscreen" },
  args: {
    brand,
    brandLabel: "Veyra — return to home",
    brandHref: "#",
    items: [
      { href: "#tarot", label: "The Tarot" },
      { href: "#journal", label: "Journal", active: true },
    ],
  },
} satisfies Meta<typeof Header>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithActions: Story = {
  args: {
    actions: (
      <Button variant="ghost" size="sm">
        Sign in
      </Button>
    ),
  },
};

export const BrandOnly: Story = { args: { items: [], brand: "Phase" } };
