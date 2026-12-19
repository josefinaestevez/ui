import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button.js";
import { Divider } from "./Divider.js";

const meta = {
  title: "Components/Divider",
  component: Divider,
  parameters: { layout: "padded" },
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Between sign-in options. */
export const WithLabel: Story = {
  args: { children: "or" },
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-4">
      <Button variant="ghost">Continue with Google</Button>
      <Divider {...args} />
      <Button>Sign in with email</Button>
    </div>
  ),
};

/** A plain rule between sections. */
export const Plain: Story = {
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-4 font-text text-sm text-text">
      <p>Your details</p>
      <Divider {...args} />
      <p>Your readings</p>
    </div>
  ),
};
