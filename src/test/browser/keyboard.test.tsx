import { composeStories } from "@storybook/react-vite";
import { render, screen } from "@testing-library/react";
import { userEvent } from "vitest/browser";
import preview from "../../../.storybook/preview.js";
import * as DisclosureStories from "../../components/Disclosure.stories.js";
import * as HeaderStories from "../../components/Header.stories.js";
import * as LanguageSwitcherStories from "../../components/LanguageSwitcher.stories.js";

// Keyboard flows with real key presses (Playwright, in Chromium), so the browser itself
// decides the tab order and runs native behaviour such as `<summary>` activation.
const { WithActions } = composeStories(HeaderStories, preview);
const { Inline } = composeStories(DisclosureStories, preview);
const { Controlled } = composeStories(LanguageSwitcherStories, preview);

describe("keyboard flows", () => {
  test("Header: Tab goes brand, nav links, then actions", async () => {
    render(<WithActions />);
    const order = [
      screen.getByRole("link", { name: "Veyra — return to home" }),
      screen.getByRole("link", { name: "The Tarot" }),
      screen.getByRole("link", { name: "Journal" }),
      screen.getByRole("button", { name: "Sign in" }),
    ];
    for (const element of order) {
      await userEvent.tab();
      expect(element).toHaveFocus();
    }
  });

  test("Disclosure: Enter and Space toggle the content", async () => {
    render(<Inline />);
    // `<summary>` has no ARIA role Testing Library can query, so find it from its text.
    const summary = screen.getByText("How to read this").closest("summary");
    const content = screen.getByText(/Each transit is an angle/);
    await userEvent.tab();
    expect(summary).toHaveFocus();
    expect(content).not.toBeVisible();

    await userEvent.keyboard("{Enter}");
    await expect.poll(() => content.checkVisibility()).toBe(true);
    await userEvent.keyboard(" ");
    await expect.poll(() => content.checkVisibility()).toBe(false);
  });

  test("LanguageSwitcher: Enter and Space select a language and update aria-pressed", async () => {
    render(<Controlled />);
    const english = screen.getByRole("button", { name: "EN English" });
    const spanish = screen.getByRole("button", { name: "ES Español" });
    expect(english).toHaveAttribute("aria-pressed", "true");

    await userEvent.tab();
    await userEvent.tab();
    expect(spanish).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(spanish).toHaveAttribute("aria-pressed", "true");
    expect(english).toHaveAttribute("aria-pressed", "false");

    await userEvent.tab({ shift: true });
    expect(english).toHaveFocus();
    await userEvent.keyboard(" ");
    expect(english).toHaveAttribute("aria-pressed", "true");
    expect(spanish).toHaveAttribute("aria-pressed", "false");
  });
});
