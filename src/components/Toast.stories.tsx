import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, type ReactNode } from "react";
import { expect } from "storybook/test";
import { Button } from "./Button.js";
import { ToastProvider, useToast } from "./Toast.js";

interface DemoProps {
  trigger: string;
  message: string;
  action?: ReactNode;
  /** Shows the toast on the first render, for the visual tests (plays don't run there). */
  shown?: boolean;
}

function Trigger({ trigger, message, action, shown }: DemoProps) {
  const { toast } = useToast();
  useEffect(() => {
    if (shown) toast(message, { action });
  }, [shown, message, action, toast]);
  return <Button onClick={() => toast(message, { action })}>{trigger}</Button>;
}

/** The provider an app puts near its root, with a button that confirms an action. */
function Demo(props: DemoProps) {
  // Long enough that the toast doesn't leave while a test or a reader looks at it.
  return (
    <ToastProvider label="Notifications" dismissLabel="Dismiss" duration={60_000}>
      <Trigger {...props} />
    </ToastProvider>
  );
}

const meta = {
  title: "Components/Toast",
  component: Demo,
  args: { trigger: "Change password", message: "Your password was changed." },
  // Visual tests (src/test/visual/): the toast is fixed to the bottom of the viewport, so screenshot
  // the whole page, with it shown, plus its entry animation with and without reduced motion.
  parameters: { visual: { args: { shown: true }, page: true } },
  tags: ["motion"],
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Waits for the entry animation (it starts at opacity 0), so visibility and axe's contrast checks see the final state. */
async function settled(region: HTMLElement) {
  await Promise.all(region.getAnimations({ subtree: true }).map((animation) => animation.finished));
}

/** A confirmation, announced through the status region; Escape inside it closes it. */
export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Change password" }));
    const region = await canvas.findByRole("region", { name: "Notifications" });
    await expect(canvas.getByRole("status")).toHaveTextContent("Your password was changed.");
    await settled(region);
    const close = canvas.getByRole("button", { name: "Dismiss" });
    await expect(close).toBeVisible();
    close.focus();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.queryByRole("button", { name: "Dismiss" })).not.toBeInTheDocument();
  },
};

/** With a link to where the saved thing lives. */
export const WithAction: Story = {
  args: {
    trigger: "Save",
    message: "Transits saved to your journal.",
    action: (
      <a
        href="#journal"
        className="rounded-sm px-2 py-3 font-medium text-accent underline underline-offset-4 focus-ring"
      >
        Open
      </a>
    ),
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await settled(await canvas.findByRole("region", { name: "Notifications" }));
    await expect(canvas.getByRole("link", { name: "Open" })).toBeVisible();
  },
};

/** A long message wraps, and the close button stays in place. */
export const LongMessage: Story = {
  args: {
    trigger: "Save details",
    message: "Bea’s details were saved. Readings saved for the old details stay in your journal without the name.",
  },
};
