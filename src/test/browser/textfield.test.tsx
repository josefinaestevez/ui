import { composeStories } from "@storybook/react-vite";
import { render, screen } from "@testing-library/react";
import { userEvent } from "vitest/browser";
import preview from "../../../.storybook/preview.js";
import * as TextFieldStories from "../../components/TextField.stories.js";

// Label, hint and error association as the real browser computes it, plus real key presses.
const { WithError, SignInForm, HiddenLabels } = composeStories(
  TextFieldStories,
  preview
);

describe("TextField in the browser", () => {
  test("the error and hint describe the input, error first", () => {
    render(<WithError />);
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(
      "Enter an email address like name@example.com. We never share it."
    );
  });

  test("clicking the label focuses the input", async () => {
    render(<WithError />);
    await userEvent.click(screen.getByText("Email", { selector: "label" }));
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveFocus();
  });

  test("Tab moves through the fields and typing fills them", async () => {
    render(<SignInForm />);
    const email = screen.getByRole("textbox", { name: "Email" });
    const password = screen.getByLabelText(/^Password/);
    await userEvent.tab();
    expect(email).toHaveFocus();
    await userEvent.keyboard("luna@example.com");
    expect(email).toHaveValue("luna@example.com");
    await userEvent.tab();
    expect(password).toHaveFocus();
  });

  test("hidden labels still name the inputs", () => {
    render(<HiddenLabels />);
    const email = screen.getByRole("textbox", { name: "Email" });
    expect(email).toBeVisible();
    expect(
      screen.getByText("Email", { selector: "label" }).getBoundingClientRect()
        .width
    ).toBeLessThanOrEqual(1);
  });
});
