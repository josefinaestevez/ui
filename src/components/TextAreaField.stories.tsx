import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { TextAreaField } from "./TextAreaField.js";

const meta = {
  title: "Components/TextAreaField",
  component: TextAreaField,
  parameters: { layout: "padded" },
  args: { label: "Message", name: "message" },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof TextAreaField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithHint: Story = {
  args: { label: "Your question", hint: "Open questions work best: “What do I need to see about…”" },
};

export const WithError: Story = {
  args: { error: "Write a message before sending.", hint: "We read every message.", required: true },
};

/** `showCount` with `maxLength`: the count is read with the field, not announced on every keystroke. */
export const WithCount: Story = {
  args: { maxLength: 500, showCount: true, defaultValue: "The transit page could show tomorrow too." },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByRole("textbox", { name: "Message" });
    await userEvent.type(textarea, "!");
    await expect(canvas.getByText("42/500")).toBeInTheDocument();
  },
};

export const Disabled: Story = { args: { defaultValue: "Thanks for the app!", disabled: true } };
