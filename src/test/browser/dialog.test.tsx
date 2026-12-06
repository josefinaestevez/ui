import { composeStories } from "@storybook/react-vite";
import { render, screen } from "@testing-library/react";
import { userEvent } from "vitest/browser";
import preview from "../../../.storybook/preview.js";
import * as DialogStories from "../../components/Dialog.stories.js";

// The native <dialog> in Chromium, with real key presses and clicks (Playwright): what the jsdom
// stand-in in Dialog.test.tsx can't show, such as the browser's own focus handling, Escape,
// the inert page and the ::backdrop.
const { SignIn, Confirm } = composeStories(DialogStories, preview);

async function openSignIn() {
  render(<SignIn />);
  const trigger = screen.getByRole("button", { name: "Sign in" });
  await userEvent.tab();
  expect(trigger).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  const dialog = screen.getByRole("dialog", {
    name: "Save your reading",
  }) as HTMLDialogElement;
  await expect.poll(() => dialog.matches(":modal")).toBe(true);
  return { trigger, dialog };
}

describe("Dialog in a real browser", () => {
  test("opening moves focus to the first field; Tab goes to the submit and close buttons", async () => {
    await openSignIn();
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveFocus();
    await userEvent.tab();
    expect(
      screen.getByRole("button", { name: "Create account" })
    ).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
  });

  test("Escape closes it and focus returns to the trigger", async () => {
    const { trigger, dialog } = await openSignIn();
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => dialog.open).toBe(false);
    expect(dialog).not.toBeVisible();
    expect(trigger).toHaveFocus();
  });

  test("the page behind is inert and doesn't scroll while it is open", async () => {
    const { trigger, dialog } = await openSignIn();
    // Inert content can't take focus, and a point over it hits the dialog's ::backdrop.
    trigger.focus();
    expect(trigger).not.toHaveFocus();
    const rect = trigger.getBoundingClientRect();
    expect(
      document.elementFromPoint(
        rect.x + rect.width / 2,
        rect.y + rect.height / 2
      )
    ).toBe(dialog);
    expect(getComputedStyle(document.documentElement).overflow).toBe("hidden");

    await userEvent.keyboard("{Escape}");
    await expect
      .poll(() => getComputedStyle(document.documentElement).overflow)
      .not.toBe("hidden");
  });

  test("a click on the backdrop closes it, a click on the panel doesn't", async () => {
    const { trigger, dialog } = await openSignIn();
    // Positions are relative to the dialog's top-left corner.
    await userEvent.click(dialog, { position: { x: 4, y: 4 } });
    expect(dialog.open).toBe(true);
    await userEvent.click(dialog, { position: { x: -8, y: -8 } });
    await expect.poll(() => dialog.open).toBe(false);
    expect(trigger).toHaveFocus();
  });

  test("with closeOnBackdropClick={false}, a backdrop click does nothing", async () => {
    render(<Confirm />);
    await userEvent.click(screen.getByRole("button", { name: "Leave" }));
    const dialog = screen.getByRole("dialog", {
      name: "Save before leaving?",
    }) as HTMLDialogElement;
    await userEvent.click(dialog, { position: { x: -8, y: -8 } });
    expect(dialog.open).toBe(true);
  });
});
