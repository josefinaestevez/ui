import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Radio } from "./Radio.js";

describe("Radio", () => {
  it("groups by name: arrow keys move the choice", async () => {
    const user = userEvent.setup();
    render(
      <fieldset>
        <legend>House system</legend>
        <Radio name="houses" value="placidus" label="Placidus" defaultChecked />
        <Radio name="houses" value="whole" label="Whole sign" hint="Each sign is one house." />
      </fieldset>
    );
    const placidus = screen.getByRole("radio", { name: "Placidus" });
    const whole = screen.getByRole("radio", { name: "Whole sign" });
    expect(whole).toHaveAccessibleDescription("Each sign is one house.");
    await user.tab();
    expect(placidus).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(whole).toBeChecked();
    expect(placidus).not.toBeChecked();
  });
});
