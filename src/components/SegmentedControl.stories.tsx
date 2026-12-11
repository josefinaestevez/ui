import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { SegmentedControl } from "./SegmentedControl.js";

const viewOptions = [
  { value: "year", label: "This year" },
  { value: "compare", label: "Against my chart" },
];

const typeOptions = [
  { value: "bug", label: "Something's broken" },
  { value: "idea", label: "An idea" },
  { value: "general", label: "General" },
];

const meta = {
  title: "Components/SegmentedControl",
  component: SegmentedControl,
  parameters: { layout: "padded" },
  args: { label: "View", options: viewOptions, value: "year", onChange: () => {} },
  argTypes: { appearance: { control: "inline-radio", options: ["segmented", "chips"] } },
  // Stateful, so the controls and the play functions can change the selection.
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <div className="max-w-md">
        <SegmentedControl {...args} value={value} onChange={setValue} />
      </div>
    );
  },
} satisfies Meta<typeof SegmentedControl<string>>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Switching a view: equal-width options in one bar. */
export const Segmented: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("button", { name: "Against my chart" })).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByRole("button", { name: "This year" })).toHaveAttribute("aria-pressed", "false");
  },
};

/** Picking a type in a form: separate chips that wrap. */
export const Chips: Story = {
  args: { label: "Feedback type", options: typeOptions, value: "general", appearance: "chips" },
};

export const Disabled: Story = { args: { disabled: true } };
