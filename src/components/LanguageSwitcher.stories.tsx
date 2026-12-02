import type { Meta, StoryObj } from "@storybook/react-vite";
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
};

export const ThreeLanguages: Story = {
  args: {
    languages: [...languages, { code: "pt", label: "PT", name: "Português" }],
    value: "es",
  },
};
