import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Footer, MORE_BY_JOSEFINA } from "./Footer.js";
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

export const WithMoreByJosefina: Story = {
  args: { moreBy: MORE_BY_JOSEFINA.filter((project) => project.label !== "Veyra") },
};

export const WithLanguageSwitcher: Story = {
  render: function Render(args) {
    const [language, setLanguage] = useState("en");
    return (
      <Footer {...args} moreBy={MORE_BY_JOSEFINA}>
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
