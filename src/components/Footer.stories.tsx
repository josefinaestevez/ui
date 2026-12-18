import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Footer } from "./Footer.js";
import { LanguageSwitcher } from "./LanguageSwitcher.js";

const meta = {
  title: "Components/Footer",
  component: Footer,
  parameters: { layout: "fullscreen" },
  args: { links: [{ href: "#feedback", label: "Feedback" }] },
} satisfies Meta<typeof Footer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithLanguageSwitcher: Story = {
  render: function Render(args) {
    const [language, setLanguage] = useState("en");
    return (
      <Footer {...args}>
        <LanguageSwitcher
          languages={[
            { code: "en", label: "EN", name: "English" },
            { code: "es", label: "ES", name: "Español" },
          ]}
          value={language}
          onChange={setLanguage}
        />
      </Footer>
    );
  },
};

/** The compact switcher and three links on one line at a phone's width (390px), in Spanish, the longer language. */
export const CompactOnAPhone: Story = {
  parameters: {
    viewport: {
      options: { mobile390: { name: "Phone (390px)", styles: { width: "390px", height: "200px" }, type: "mobile" } },
    },
  },
  globals: { viewport: { value: "mobile390", isRotated: false } },
  args: {
    links: [
      { href: "#glosario", label: "Glosario" },
      { href: "#comentarios", label: "Comentarios" },
      { href: "#apoya", label: "Apoya Marea" },
    ],
  },
  render: function Render(args) {
    const [language, setLanguage] = useState("es");
    return (
      <Footer {...args}>
        <LanguageSwitcher
          variant="compact"
          label="Idioma"
          languages={[
            { code: "en", label: "EN", name: "English" },
            { code: "es", label: "ES", name: "Español" },
          ]}
          value={language}
          onChange={setLanguage}
        />
      </Footer>
    );
  },
};
