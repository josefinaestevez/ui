import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button.js";
import { Header } from "./Header.js";
import { LanguageSwitcher } from "./LanguageSwitcher.js";

const brand = (
  <>
    <span aria-hidden className="text-lg text-arcana-accent/60 group-hover:text-arcana-accent">
      ✦
    </span>
    Veyra
  </>
);

const meta = {
  title: "Components/Header",
  component: Header,
  parameters: { layout: "fullscreen" },
  args: {
    brand,
    brandLabel: "Veyra — return to home",
    brandHref: "#",
    items: [
      { href: "#tarot", label: "The Tarot" },
      { href: "#journal", label: "Journal", active: true },
    ],
  },
} satisfies Meta<typeof Header>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithActions: Story = {
  args: {
    actions: (
      <Button variant="ghost" size="sm">
        Sign in
      </Button>
    ),
  },
};

export const BrandOnly: Story = { args: { items: [], brand: "Phase" } };

const narrowViewports = {
  mobile320: { name: "Small phone (320px)", styles: { width: "320px", height: "568px" }, type: "mobile" },
  mobile375: { name: "Phone (375px)", styles: { width: "375px", height: "667px" }, type: "mobile" },
} as const;

/**
 * Three items and an action on a phone. Below `sm` the nav gets its own row under the brand
 * and the actions, so no label wraps and the page doesn't scroll sideways.
 */
export const NarrowScreen: Story = {
  args: {
    items: [
      { href: "#transits", label: "Transits" },
      { href: "#chart", label: "Birth chart", active: true },
      { href: "#journal", label: "Journal" },
    ],
    actions: (
      <Button variant="ghost" size="sm">
        Sign in
      </Button>
    ),
  },
  parameters: { viewport: { options: narrowViewports } },
  globals: { viewport: { value: "mobile320", isRotated: false } },
};

export const NarrowScreen375: Story = {
  ...NarrowScreen,
  name: "Narrow screen (375px, language switcher)",
  args: {
    ...NarrowScreen.args,
    actions: <NarrowLanguageSwitcher />,
  },
  globals: { viewport: { value: "mobile375", isRotated: false } },
};

function NarrowLanguageSwitcher() {
  const [value, setValue] = useState<"en" | "es">("en");
  return (
    <LanguageSwitcher
      languages={[
        { code: "en", label: "EN", name: "English" },
        { code: "es", label: "ES", name: "Español" },
      ]}
      value={value}
      onChange={setValue}
    />
  );
}
