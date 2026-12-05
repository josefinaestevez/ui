import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { fn } from "storybook/test";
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
  argTypes: {
    open: { control: false },
    title: { control: "text" },
    description: { control: "text" },
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A sign-in window like Veyra's: focus starts on the first field and returns to the trigger on close. */
export const SignIn: Story = {
  render: (args) => (
    <WithTrigger
      {...args}
      trigger="Sign in"
      renderContent={() => (
        <form className="space-y-3" onSubmit={(event) => event.preventDefault()}>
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
