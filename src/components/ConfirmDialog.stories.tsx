import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn } from "storybook/test";
import { Button } from "./Button.js";
import { ConfirmDialog, type ConfirmDialogProps } from "./ConfirmDialog.js";

/** Renders the trigger and keeps `open` in state, the way an app would. */
function WithTrigger(args: ConfirmDialogProps) {
  const [open, setOpen] = useState(args.open ?? false);
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Delete reading
      </Button>
      <ConfirmDialog
        {...args}
        open={open}
        onCancel={() => {
          args.onCancel();
          setOpen(false);
        }}
        onConfirm={() => {
          args.onConfirm();
          setOpen(false);
        }}
      />
    </>
  );
}

const meta = {
  title: "Components/ConfirmDialog",
  component: ConfirmDialog,
  args: {
    open: false,
    title: "Delete this reading?",
    body: "It will be removed from your journal. This can't be undone.",
    confirmLabel: "Delete",
    cancelLabel: "Cancel",
    onConfirm: fn(),
    onCancel: fn(),
  },
  argTypes: { tone: { control: "inline-radio", options: ["danger", "primary"] } },
  // Visual tests: screenshot each story open over the whole viewport (the dialog is in the top layer).
  parameters: { visual: { args: { open: true }, page: true } },
  render: (args) => <WithTrigger {...args} />,
} satisfies Meta<typeof ConfirmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Waits for the entry animation, so visibility and axe's contrast checks see the final state. */
async function settled(dialog: HTMLElement) {
  await Promise.all(dialog.getAnimations().map((animation) => animation.finished));
}

/** Opens it: focus starts on Cancel, and Cancel closes it with focus back on the trigger. */
export const Danger: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Delete reading" });
    await userEvent.click(trigger);
    const dialog = canvas.getByRole("dialog", { name: "Delete this reading?" });
    await settled(dialog);
    await expect(canvas.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onCancel).toHaveBeenCalled();
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toHaveFocus();
  },
};

/** Left open at the end, so axe checks the open dialog. */
export const Primary: Story = {
  args: {
    tone: "primary",
    title: "Replace your birth details?",
    body: "Your saved readings will be recalculated.",
    confirmLabel: "Replace",
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete reading" }));
    const dialog = canvas.getByRole("dialog", { name: "Replace your birth details?" });
    await settled(dialog);
    await expect(dialog).toHaveAccessibleDescription("Your saved readings will be recalculated.");
    await expect(canvas.getByRole("button", { name: "Cancel" })).toHaveFocus();
  },
};

/** While the action runs: the confirm button shows a spinner, and Cancel and Escape do nothing. */
export const Busy: Story = {
  args: { busy: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete reading" }));
    const dialog = canvas.getByRole("dialog", { name: "Delete this reading?" });
    await settled(dialog);
    await userEvent.keyboard("{Escape}");
    // Cancel has focus; it is aria-disabled (pointer-events: none), so press it with the keyboard.
    await expect(canvas.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onCancel).not.toHaveBeenCalled();
    await expect(dialog).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Delete" })).toHaveAttribute("aria-busy", "true");
  },
};
