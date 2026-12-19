import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Radio } from "./Radio.js";

const systems = [
  { value: "placidus", label: "Placidus", hint: "The most common choice." },
  { value: "whole", label: "Whole sign", hint: "Each sign is one house." },
  { value: "equal", label: "Equal" },
];

const meta = {
  title: "Components/Radio",
  component: Radio,
  parameters: { layout: "padded" },
  args: { label: "Placidus" },
  // A group in a fieldset, as the options are used.
  render: function Render(args) {
    const [value, setValue] = useState("placidus");
    return (
      <fieldset disabled={args.disabled} className="max-w-sm">
        <legend className="eyebrow mb-2">House system</legend>
        {systems.map((system) => (
          <Radio
            key={system.value}
            name="house-system"
            value={system.value}
            label={system.label}
            hint={system.hint}
            checked={value === system.value}
            onChange={() => setValue(system.value)}
            rowClassName="rounded-lg px-2 hover:bg-accent/5"
          />
        ))}
      </fieldset>
    );
  },
} satisfies Meta<typeof Radio>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Group: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("radio", { name: "Placidus" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("radio", { name: "Whole sign" })).toBeChecked();
  },
};

export const Disabled: Story = { args: { disabled: true } };
