import type { Meta, StoryObj } from "@storybook/react-vite";
import { Alert } from "./Alert.js";
import { Button } from "./Button.js";

const meta: Meta<typeof Alert> = {
  title: "Components/Alert",
  component: Alert,
  parameters: { layout: "padded" },
  args: { children: "We couldn't sign you in. The link may have expired; ask for a new one." },
  argTypes: {
    tone: { control: "inline-radio", options: ["danger", "info"] },
    appearance: { control: "inline-radio", options: ["box", "inline"] },
  },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
};

export default meta;
type Story = StoryObj<typeof Alert>;

export const Danger: Story = {};

export const Info: Story = {
  args: { tone: "info", children: "Check your email: we sent you a sign-in link." },
};

/** A load failure with a way to ask again, as Phase's saved readings do. */
export const WithAction: Story = {
  args: {
    children: "Your saved readings didn't load.",
    action: (
      <Button variant="ghost" size="sm" shape="pill">
        Retry
      </Button>
    ),
  },
};

export const Dismissible: Story = {
  args: { onDismiss: () => {}, dismissLabel: "Dismiss" },
};

/** Text only, for an error line under a form. */
export const Inline: Story = {
  args: { appearance: "inline", children: "Something went wrong. Please try again." },
};
