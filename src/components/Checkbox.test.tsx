import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { Checkbox } from "./Checkbox.js";

describe("Checkbox", () => {
  it("is named by its label, and the hint describes it without joining the name", () => {
    render(<Checkbox label="Keep these details" hint="Only you can see them." />);
    const box = screen.getByRole("checkbox", { name: "Keep these details" });
    expect(box).toHaveAccessibleDescription("Only you can see them.");
  });

  it("toggles with a click on the label and with Space", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [checked, setChecked] = useState(false);
      return <Checkbox label="This is me" checked={checked} onChange={(event) => setChecked(event.target.checked)} />;
    }
    render(<Controlled />);
    const box = screen.getByRole("checkbox", { name: "This is me" });
    await user.tab();
    expect(box).toHaveFocus();
    await user.keyboard(" ");
    expect(box).toBeChecked();
    await user.click(screen.getByText("This is me"));
    expect(box).not.toBeChecked();
  });

  it("keeps a caller's id and aria-describedby, and forwards the ref", () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <>
        <p id="extra">Extra</p>
        <Checkbox ref={ref} id="keep" label="Keep" hint="Hint" aria-describedby="extra" />
      </>
    );
    const box = screen.getByRole("checkbox", { name: "Keep" });
    expect(box).toHaveAttribute("id", "keep");
    expect(box).toHaveAccessibleDescription("Hint Extra");
    expect(ref.current).toBe(box);
  });

  it("is skipped by Tab and not toggled when disabled, also through a fieldset", async () => {
    const user = userEvent.setup();
    render(
      <fieldset disabled>
        <Checkbox label="Off" />
      </fieldset>
    );
    const box = screen.getByRole("checkbox", { name: "Off" });
    await user.click(screen.getByText("Off"));
    expect(box).not.toBeChecked();
    await user.tab();
    expect(box).not.toHaveFocus();
  });

  it("has a 44px row and the focus ring (touch target and focus jsdom can't measure)", () => {
    render(<Checkbox label="Keep" className="mt-2" rowClassName="hover:bg-accent/5" />);
    const row = screen.getByText("Keep").closest("label");
    expect(row).toHaveClass("min-h-11", "hover:bg-accent/5");
    expect(row?.parentElement).toHaveClass("mt-2");
    expect(screen.getByRole("checkbox")).toHaveClass("focus-ring");
  });
});
