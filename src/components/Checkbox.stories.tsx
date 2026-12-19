import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Checkbox } from "./Checkbox.js";

const meta = {
  title: "Components/Checkbox",
  component: Checkbox,
  parameters: { layout: "padded" },
  args: { label: "Keep these details for next time" },
  // Stateful, so the controls and the play function can toggle it.
  render: function Render(args) {
    const [checked, setChecked] = useState(Boolean(args.checked));
    return (
      <div className="max-w-sm">
        <Checkbox {...args} checked={checked} onChange={(event) => setChecked(event.target.checked)} />
      </div>
    );
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole("checkbox", { name: "Keep these details for next time" });
    await userEvent.tab();
    await expect(box).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(box).toBeChecked();
  },
};

export const Checked: Story = { args: { checked: true } };

export const WithHint: Story = {
  args: { hint: "Only you can see them. You can delete them from your account." },
};

/** A long label wraps next to the box. */
export const LongLabel: Story = {
  args: {
    label: "These are my own details, so use them for my transits and my chart from now on",
    checked: true,
  },
};

export const Disabled: Story = { args: { disabled: true } };
