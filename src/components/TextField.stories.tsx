import type { Meta, StoryObj } from "@storybook/react-vite";
import { TextField, inputVariants } from "./TextField.js";

const meta = {
  title: "Components/TextField",
  component: TextField,
  parameters: { layout: "padded" },
  args: { label: "Email", type: "email", name: "email", autoComplete: "email" },
  argTypes: {
    type: {
      control: "inline-radio",
      options: ["text", "email", "password", "search", "date", "time"],
    },
  },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithPlaceholder: Story = {
  args: { placeholder: "you@example.com" },
};

export const WithHint: Story = {
  args: {
    label: "Birth time",
    type: "time",
    name: "birthTime",
    autoComplete: undefined,
    hint: "Leave it empty if you don't know it; houses and the Moon will be less precise.",
  },
};

export const WithError: Story = {
  args: {
    defaultValue: "luna@",
    error: "Enter an email address like name@example.com.",
    hint: "We never share it.",
  },
};

export const Required: Story = {
  args: {
    label: "Password",
    type: "password",
    name: "password",
    autoComplete: "current-password",
    required: true,
  },
};

export const Disabled: Story = {
  args: { defaultValue: "luna@example.com", disabled: true },
};

/** Optional fields: put the marker in the label, as Phase does. */
export const Optional: Story = {
  args: {
    label: (
      <>
        Name <span className="text-arcana-muted">(optional)</span>
      </>
    ),
    type: "text",
    name: "name",
    autoComplete: "off",
  },
};

/** A sign-in form: every field has a visible label. */
export const SignInForm: Story = {
  render: () => (
    <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
      <TextField
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        required
      />
      <TextField
        label="Password"
        type="password"
        name="password"
        autoComplete="current-password"
        required
      />
    </form>
  ),
};

/**
 * `hideLabel` for a compact form whose context is already clear (here, under a "Sign in" heading).
 * The labels are visually hidden but still name the inputs; prefer visible labels.
 */
export const HiddenLabels: Story = {
  render: () => (
    <form
      className="space-y-3"
      aria-labelledby="sign-in"
      onSubmit={(event) => event.preventDefault()}
    >
      <h2 id="sign-in" className="font-serif text-2xl text-arcana-parchment">
        Sign in
      </h2>
      <p className="font-sans text-xs text-arcana-muted">
        Both fields are required.
      </p>
      <TextField
        label="Email"
        hideLabel
        placeholder="Email"
        type="email"
        name="email"
        autoComplete="email"
        required
      />
      <TextField
        label="Password"
        hideLabel
        placeholder="Password"
        type="password"
        name="password"
        autoComplete="current-password"
        required
      />
    </form>
  ),
};

/** `inputVariants` styles an input `TextField` doesn't render, here one with a trailing icon. */
export const InputVariants: Story = {
  render: () => (
    <div>
      <label
        htmlFor="place"
        className="mb-1.5 block font-sans text-sm text-arcana-mist"
      >
        Birth place
      </label>
      <div className="relative">
        <input
          id="place"
          type="search"
          className={inputVariants({ className: "pr-10" })}
        />
        <span
          aria-hidden="true"
          className="absolute inset-y-0 right-4 flex items-center text-arcana-accent"
        >
          ✦
        </span>
      </div>
    </div>
  ),
};
