import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useState } from "react";
import { LanguageSwitcher } from "./LanguageSwitcher.js";

const languages = [
  { code: "en", label: "EN", name: "English" },
  { code: "es", label: "ES", name: "Español" },
];

const meta = {
  title: "Components/LanguageSwitcher",
  component: LanguageSwitcher,
  args: { languages, value: "en", onChange: () => {} },
} satisfies Meta<typeof LanguageSwitcher>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <LanguageSwitcher {...args} value={value} onChange={setValue} />;
  },
  /**
   * Keyboard selection: Tab moves between the buttons, Enter and Space select, `aria-pressed`
   * follows. Starts on the first button rather than tabbing in from the page, so it also works
   * with several stories on the Docs page.
   */
  play: async ({ canvas, userEvent }) => {
    const english = canvas.getByRole("button", { name: "EN English" });
    const spanish = canvas.getByRole("button", { name: "ES Español" });
    await expect(english).toHaveAttribute("aria-pressed", "true");
    await expect(spanish).toHaveAttribute("aria-pressed", "false");

    english.focus();
    await expect(english).toHaveFocus();
    await userEvent.tab();
    await expect(spanish).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(spanish).toHaveAttribute("aria-pressed", "true");
    await expect(english).toHaveAttribute("aria-pressed", "false");

    await userEvent.tab({ shift: true });
    await expect(english).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(english).toHaveAttribute("aria-pressed", "true");
    await expect(spanish).toHaveAttribute("aria-pressed", "false");
  },
};

export const ThreeLanguages: Story = {
  args: {
    languages: [...languages, { code: "pt", label: "PT", name: "Português" }],
    value: "es",
  },
};

/** A globe and the current code; the device's own list opens on tap, for a footer that fits one line on a phone. */
export const Compact: Story = {
  args: { variant: "compact", value: "es", label: "Idioma" },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <LanguageSwitcher {...args} value={value} onChange={setValue} />;
  },
  play: async ({ canvas, userEvent }) => {
    const select = canvas.getByRole("combobox", { name: "Idioma" });
    await expect(select).toHaveValue("es");
    select.focus();
    await userEvent.selectOptions(select, "en");
    await expect(select).toHaveValue("en");
    await expect(canvas.getByText("EN")).toBeVisible();
  },
};
