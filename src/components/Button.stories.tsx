import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button.js";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: "Begin your reading" },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["primary", "ghost", "danger"],
    },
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
