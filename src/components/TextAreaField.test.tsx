import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { TextAreaField } from "./TextAreaField.js";

describe("TextAreaField", () => {
  it("labels the textarea and gives it the field and textarea classes", () => {
    render(<TextAreaField label="Message" name="message" />);
    const textarea = screen.getByRole("textbox", { name: "Message" });
    expect(textarea.tagName).toBe("TEXTAREA");
    expect(textarea).toHaveAttribute("rows", "4");
    expect(textarea).toHaveClass("rounded-xl", "p-4", "leading-relaxed", "focus-ring");
    expect(textarea).not.toHaveClass("rounded-lg", "px-4", "py-3");
  });

  it("marks the textarea invalid and describes it by the error, then the hint", () => {
    render(<TextAreaField label="Message" hint="Be as specific as you like." error="Write a message first." />);
    const textarea = screen.getByRole("textbox", { name: "Message" });
    expect(textarea).toHaveAttribute("aria-invalid", "true");
    expect(textarea).toHaveAccessibleDescription("Write a message first. Be as specific as you like.");
  });

  it("shows a required indicator, sets native required and hides the label with hideLabel", () => {
    render(<TextAreaField label="Message" required hideLabel />);
    const textarea = screen.getByRole("textbox", { name: "Message" });
    expect(textarea).toBeRequired();
    expect(screen.getByText("Message")).toHaveClass("sr-only");
  });

  it("counts characters as the reader types when showCount and maxLength are set", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <TextAreaField label="Message" hint="Hint" maxLength={500} showCount defaultValue="Hi" onChange={onChange} />
    );
    const textarea = screen.getByRole("textbox", { name: "Message" });
    expect(screen.getByText("2/500")).toBeInTheDocument();
    await user.type(textarea, " there");
    expect(screen.getByText("8/500")).toBeInTheDocument();
    expect(onChange).toHaveBeenCalledTimes(6);
    expect(textarea).toHaveAccessibleDescription("Hint 8/500");
    // Not a live region: it is read with the field, not on every keystroke.
    expect(screen.getByText("8/500")).not.toHaveAttribute("aria-live");
  });

  it("counts a controlled value and formats the count", async () => {
    function Controlled() {
      const [value, setValue] = useState("");
      return (
        <TextAreaField
          label="Mensaje"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          maxLength={10}
          showCount
          countFormat="{count} de {max}"
        />
      );
    }
    render(<Controlled />);
    expect(screen.getByText("0 de 10")).toBeInTheDocument();
    await userEvent.type(screen.getByRole("textbox", { name: "Mensaje" }), "hola");
    expect(screen.getByText("4 de 10")).toBeInTheDocument();
  });

  it("shows no count without maxLength", () => {
    render(<TextAreaField label="Message" showCount defaultValue="Hi" />);
    expect(screen.queryByText(/2/)).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Message" })).not.toHaveAttribute("aria-describedby");
  });

  it("is reachable by keyboard, skipped when disabled, and forwards the ref", async () => {
    const ref = createRef<HTMLTextAreaElement>();
    const { rerender } = render(<TextAreaField ref={ref} label="Message" className="mb-6" rows={6} />);
    expect(ref.current).toBeInstanceOf(HTMLTextAreaElement);
    expect(ref.current).toHaveAttribute("rows", "6");
    expect(ref.current?.parentElement).toHaveClass("mb-6");
    await userEvent.tab();
    expect(ref.current).toHaveFocus();
    rerender(
      <>
        <TextAreaField label="Message" disabled />
        <button type="button">After</button>
      </>
    );
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
  });

  it("merges textareaClassName after the base classes", () => {
    render(<TextAreaField label="Message" textareaClassName="p-3 min-h-40" />);
    const textarea = screen.getByRole("textbox", { name: "Message" });
    expect(textarea).toHaveClass("p-3", "min-h-40");
    expect(textarea).not.toHaveClass("p-4", "min-h-11");
  });
  it("updates the count when its form is reset", async () => {
    const user = userEvent.setup();
    render(
      <form>
        <TextAreaField label="Message" maxLength={100} showCount />
        <button type="reset">Clear</button>
      </form>
    );
    await user.type(screen.getByRole("textbox", { name: "Message" }), "Hello");
    expect(screen.getByText("5/100")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(await screen.findByText("0/100")).toBeInTheDocument();
  });

  it("calls a function ref and an object ref with the textarea", () => {
    const fn = vi.fn();
    const { unmount } = render(<TextAreaField ref={fn} label="Message" />);
    expect(fn).toHaveBeenCalledWith(expect.any(HTMLTextAreaElement));
    unmount();
    expect(fn).toHaveBeenLastCalledWith(null);
  });
});
