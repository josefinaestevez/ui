import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TextField, inputVariants } from "./TextField.js";

describe("TextField", () => {
  it("labels the input with its visible label", () => {
    render(
      <TextField label="Email" type="email" name="email" autoComplete="email" />
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveAttribute("name", "email");
    expect(input).toHaveAttribute("autocomplete", "email");
    expect(input).not.toHaveAttribute("aria-describedby");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("describes the input by its hint", () => {
    render(
      <TextField label="Birth time" hint="Leave empty if you don't know it." />
    );
    expect(
      screen.getByRole("textbox", { name: "Birth time" })
    ).toHaveAccessibleDescription("Leave empty if you don't know it.");
  });

  it("marks the input invalid and describes it by the error, then the hint", () => {
    render(
      <TextField
        label="Email"
        hint="We never share it."
        error="Enter a valid email."
      />
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toBeInvalid();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(
      "Enter a valid email. We never share it."
    );
    expect(screen.getByText("Enter a valid email.")).toHaveClass(
      "text-arcana-danger"
    );
  });

  it("ignores an empty error", () => {
    render(<TextField label="Email" error="" />);
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveAttribute("aria-describedby");
  });

  it("keeps the caller's aria-describedby and aria-invalid", () => {
    render(
      <>
        <p id="note">Shown on your profile.</p>
        <TextField
          label="Name"
          hint="Up to 80 characters."
          aria-describedby="note"
          aria-invalid
        />
      </>
    );
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input).toHaveAccessibleDescription(
      "Up to 80 characters. Shown on your profile."
    );
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("shows a decorative required indicator and sets native required", () => {
    render(<TextField label="Name" required />);
    // The asterisk is hidden, so the accessible name is just the label.
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input).toBeRequired();
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
  });

  it("falls back to a generated id when id is empty", () => {
    render(<TextField id="" label="Name" hint="Hint" />);
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input.id).not.toBe("");
    expect(input).toHaveAccessibleDescription("Hint");
  });

  it("hides the label visually but keeps it as the input's name with hideLabel", () => {
    render(
      <TextField label="Email" hideLabel placeholder="Email" hint="Hint" />
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    const label = screen.getByText("Email", { selector: "label" });
    expect(label).toHaveClass("sr-only");
    expect(label).toHaveAttribute("for", input.id);
    expect(input).toHaveAccessibleDescription("Hint");
  });

  it("uses the caller's id", () => {
    render(<TextField id="birth place" label="Birth place" hint="City" />);
    const input = screen.getByRole("textbox", { name: "Birth place" });
    expect(input).toHaveAttribute("id", "birth place");
    // The hint id doesn't reuse the caller's id, so spaces in it don't break the link.
    expect(input).toHaveAccessibleDescription("City");
  });

  it("works controlled with user typing", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState("");
      return (
        <>
          <TextField
            label="Name"
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
          <output>{value}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.type(screen.getByRole("textbox", { name: "Name" }), "Luna");
    expect(screen.getByRole("status")).toHaveTextContent("Luna");
  });

  it("is reachable by keyboard and skipped when disabled", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<TextField label="Name" />);
    await user.tab();
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
    rerender(
      <>
        <TextField label="Name" disabled />
        <button type="button">After</button>
      </>
    );
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input).toBeDisabled();
    (document.activeElement as HTMLElement).blur();
    await user.tab();
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
  });

  it("forwards the ref to the input and splits wrapper and input classes", () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <TextField
        ref={ref}
        label="Name"
        className="mb-6"
        inputClassName="px-3 rounded-xl"
      />
    );
    expect(ref.current).toBe(screen.getByRole("textbox", { name: "Name" }));
    expect(container.firstElementChild).toHaveClass("mb-6");
    expect(ref.current).toHaveClass(
      "px-3",
      "rounded-xl",
      "py-3",
      "focus-ring",
      "min-h-11"
    );
    expect(ref.current).not.toHaveClass("px-4");
    expect(ref.current).not.toHaveClass("rounded-lg");
  });

  it("exposes inputVariants with a merged className", () => {
    const classes = inputVariants({ className: "pr-10" }).split(" ");
    expect(classes).toEqual(
      expect.arrayContaining([
        "pr-10",
        "px-4",
        "aria-invalid:border-arcana-danger",
      ])
    );
    expect(inputVariants()).toContain("border-arcana-accent/60");
  });

  it("renders on the server without client code", () => {
    const html = renderToStaticMarkup(
      <TextField label="Email" hint="Hint" error="Error" required />
    );
    expect(html).toMatch(
      /<label for="([^"]+)"[^>]*>Email<span aria-hidden="true"/
    );
    const id = html.match(/<label for="([^"]+)"/)?.[1];
    expect(html).toContain(`id="${id}"`);
    expect(html).toContain(`aria-describedby="${id}-error ${id}-hint"`);
    expect(html.indexOf(">Error<")).toBeLessThan(html.indexOf(">Hint<"));
  });
});
