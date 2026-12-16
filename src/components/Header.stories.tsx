import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button } from "./Button.js";
import { Header } from "./Header.js";
import { LanguageSwitcher } from "./LanguageSwitcher.js";

const brand = (
  <>
    <span aria-hidden className="text-lg text-accent/60 group-hover:text-accent">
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
  /**
   * Tab order: brand, then the nav links, then the actions. Starts on the brand rather than
   * tabbing in from the page, so it also works with several stories on the Docs page.
   */
  play: async ({ canvas, userEvent }) => {
    const [brand, ...rest] = [
      canvas.getByRole("link", { name: "Veyra — return to home" }),
      canvas.getByRole("link", { name: "The Tarot" }),
      canvas.getByRole("link", { name: "Journal" }),
      canvas.getByRole("button", { name: "Sign in" }),
    ];
    brand!.focus();
    await expect(brand).toHaveFocus();
    for (const element of rest) {
      await userEvent.tab();
      await expect(element).toHaveFocus();
    }
  },
};

export const BrandOnly: Story = {
  args: { items: [], brand: "Phase", brandLabel: "Phase — return to home" },
};

const narrowViewports = {
  mobile320: {
    name: "Small phone (320px)",
    styles: { width: "320px", height: "568px" },
    type: "mobile",
  },
  mobile375: {
    name: "Phone (375px)",
    styles: { width: "375px", height: "667px" },
    type: "mobile",
  },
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

/**
 * Four items and an action on a small phone, with `menuLabel`: below `sm` the nav collapses
 * behind a menu button at the end of the row and opens as a list under it.
 */
export const NarrowScreenMenu: Story = {
  name: "Narrow screen (menu)",
  args: {
    items: [
      { href: "#transits", label: "Transits", active: true },
      { href: "#chart", label: "Birth chart" },
      { href: "#solar-return", label: "Solar return" },
      { href: "#synastry", label: "Synastry" },
      // In the footer on wider screens; only in the menu on phones.
      { href: "#glossary", label: "Glossary", menuOnly: true },
      { href: "#feedback", label: "Feedback", menuOnly: true },
    ],
    menuLabel: "Menu",
    actions: (
      <Button variant="ghost" size="sm">
        Sign in
      </Button>
    ),
  },
  parameters: { viewport: { options: narrowViewports } },
  globals: { viewport: { value: "mobile320", isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    const menu = canvas.getByRole("button", { name: "Menu" });
    await expect(canvas.queryByRole("link", { name: "Synastry" })).not.toBeInTheDocument();
    await userEvent.click(menu);
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("link", { name: "Synastry" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Glossary" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toHaveFocus();
  },
};

/** `menuOnly` items (Glossary, Feedback) stay out of the wide nav: here they live in the footer. */
export const MenuOnlyItemsWide: Story = {
  name: "Menu-only items (wide)",
  args: NarrowScreenMenu.args,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Synastry" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Glossary", hidden: true })).not.toBeVisible();
  },
};

/**
 * Signed in on a phone: `menuContent` puts the account section (email, links, sign out) in the same
 * menu, after the readings, and the app hides its account control in `actions` below `sm`.
 */
export const NarrowScreenMenuWithAccount: Story = {
  name: "Narrow screen (menu with account)",
  args: {
    items: NarrowScreenMenu.args?.items,
    menuLabel: "Menu",
    menuContent: (
      <div>
        <p className="px-3 py-2 text-xs break-all text-text-secondary">you@example.com</p>
        <a href="#journal" className="focus-ring flex min-h-11 items-center rounded-sm px-3 text-sm text-text">
          My journal
        </a>
        <a href="#account" className="focus-ring flex min-h-11 items-center rounded-sm px-3 text-sm text-text">
          Your account
        </a>
        <Button variant="link" tone="muted" className="px-3">
          Sign out
        </Button>
      </div>
    ),
  },
  parameters: { viewport: { options: narrowViewports } },
  globals: { viewport: { value: "mobile320", isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    const menu = canvas.getByRole("button", { name: "Menu" });
    await userEvent.click(menu);
    await expect(canvas.getByRole("link", { name: "Synastry" })).toBeVisible();
    await expect(canvas.getByText("you@example.com")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Sign out" })).toBeVisible();
  },
};
