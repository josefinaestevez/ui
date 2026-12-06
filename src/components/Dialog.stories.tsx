import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { expect, fn } from "storybook/test";
import { Button } from "./Button.js";
import { Dialog, type DialogProps } from "./Dialog.js";

type WithTriggerProps = DialogProps & {
  trigger: string;
  /** The dialog's content; gets a function that closes it, for a Cancel button. */
  renderContent: (close: () => void) => ReactNode;
};

/** Renders the trigger and keeps `open` in state, the way an app would. */
function WithTrigger({ trigger, renderContent, ...args }: WithTriggerProps) {
  const [open, setOpen] = useState(args.open);
  function onOpenChange(next: boolean) {
    args.onOpenChange(next);
    setOpen(next);
  }
  return (
    <>
      <Button onClick={() => setOpen(true)}>{trigger}</Button>
      <Dialog {...args} open={open} onOpenChange={onOpenChange}>
        {renderContent(() => onOpenChange(false))}
      </Dialog>
    </>
  );
}

const meta = {
  title: "Components/Dialog",
  component: Dialog,
  args: {
    open: false,
    onOpenChange: fn(),
    title: "Save your reading",
    description: "Create a free account to build your journal.",
    closeLabel: "Close",
    showCloseButton: true,
    closeOnBackdropClick: true,
  },
  // Visual tests (src/test/visual/): screenshot each story open, over the whole viewport (the
  // dialog and its backdrop are in the top layer), plus its entry animation with and without
  // reduced motion.
  parameters: { visual: { args: { open: true }, page: true } },
  tags: ["motion"],
  argTypes: {
    open: { control: false },
    title: { control: "text" },
    description: { control: "text" },
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Waits for the entry animation (it starts at opacity 0), so visibility and axe's contrast checks see the final state. */
async function settled(dialog: HTMLElement) {
  await Promise.all(
    dialog.getAnimations().map((animation) => animation.finished)
  );
}

/**
 * A sign-in window like Veyra's: focus starts on the first field and returns to the trigger on
 * close. The play function opens it, so axe also checks the open dialog. Real key presses,
 * inertness and backdrop clicks are tested in `src/test/browser/dialog.test.tsx`.
 */
export const SignIn: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Sign in" }));
    const dialog = canvas.getByRole("dialog", { name: "Save your reading" });
    await settled(dialog);
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleDescription(
      "Create a free account to build your journal."
    );
    await expect(canvas.getByRole("textbox", { name: "Email" })).toHaveFocus();
    await expect(canvas.getByRole("button", { name: "Close" })).toBeVisible();
    await expect(args.onOpenChange).not.toHaveBeenCalled();
  },
  render: (args) => (
    <WithTrigger
      {...args}
      trigger="Sign in"
      renderContent={() => (
        <form
          className="space-y-3"
          onSubmit={(event) => event.preventDefault()}
        >
          <label className="block text-sm text-arcana-mist">
            Email
            <input
              type="email"
              autoComplete="email"
              className="mt-1.5 block w-full rounded-lg border border-arcana-accent/20 bg-arcana-ink px-4 py-2.5 text-arcana-parchment focus-ring"
            />
          </label>
          <Button type="submit" className="w-full">
            Create account
          </Button>
        </form>
      )}
    />
  ),
};

/** A confirmation like Phase's "leave" dialog: its own Cancel button, no close button, no backdrop close. */
export const Confirm: Story = {
  args: {
    title: "Save before leaving?",
    description: "Your transits for today aren't saved yet.",
    showCloseButton: false,
    closeOnBackdropClick: false,
  },
  /** Opens it, then Cancel closes it (through `onOpenChange(false)`) and focus returns to the trigger. */
  play: async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Leave" });
    await userEvent.click(trigger);
    const dialog = canvas.getByRole("dialog", { name: "Save before leaving?" });
    await settled(dialog);
    await expect(dialog).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: "Close" })
    ).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toHaveFocus();
  },
  render: (args) => (
    <WithTrigger
      {...args}
      trigger="Leave"
      renderContent={(close) => (
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" size="sm" shape="pill" onClick={close}>
            Cancel
          </Button>
          <Button size="sm" shape="pill" onClick={close}>
            Save
          </Button>
        </div>
      )}
    />
  ),
};
