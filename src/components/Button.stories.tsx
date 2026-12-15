import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button.js";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: "Begin your reading" },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["primary", "ghost", "danger", "link"],
    },
    tone: { control: "inline-radio", options: ["accent", "muted", "danger"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    shape: { control: "inline-radio", options: ["rounded", "pill"] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Ghost: Story = { args: { variant: "ghost" } };

export const Danger: Story = {
  args: { variant: "danger", children: "Delete reading" },
};

export const Loading: Story = {
  args: { isLoading: true, children: "Shuffling" },
};

export const Disabled: Story = { args: { disabled: true } };

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      <Button {...args} size="sm">
        Small
      </Button>
      <Button {...args} size="md">
        Medium
      </Button>
      <Button {...args} size="lg">
        Large
      </Button>
    </div>
  ),
};

export const Pill: Story = {
  args: { shape: "pill", children: "Calculate my transits" },
};

export const Shapes: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      <Button {...args} shape="rounded">
        Rounded
      </Button>
      <Button {...args} shape="pill">
        Pill
      </Button>
      <Button {...args} shape="pill" variant="ghost">
        Try again
      </Button>
    </div>
  ),
};

/** An app that sets `--radius-button: 9999px` in its theme (as Phase does): buttons without a `shape` are pills. */
export const ThemeShape: Story = {
  render: (args) => (
    <div className="flex items-center gap-4" style={{ "--radius-button": "9999px" } as React.CSSProperties}>
      <Button {...args}>Send feedback</Button>
      <Button {...args} variant="ghost">
        Try again
      </Button>
      <Button {...args} shape="rounded">
        Rounded anyway
      </Button>
    </div>
  ),
};

/** A button that reads as a text link. `tone` sets its colour; it keeps the 44px touch target. */
export const Link: Story = {
  args: { variant: "link", children: "Edit birth details" },
};

export const LinkTones: Story = {
  render: (args) => (
    <div className="flex items-center gap-6">
      <Button {...args} variant="link" tone="accent">
        Show more
      </Button>
      <Button {...args} variant="link" tone="muted">
        Cancel
      </Button>
      <Button {...args} variant="link" tone="danger">
        Delete
      </Button>
      <Button {...args} variant="link" tone="muted" className="uppercase tracking-widest hover:no-underline">
        Sign in
      </Button>
    </div>
  ),
};
