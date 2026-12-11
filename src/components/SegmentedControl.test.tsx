import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { SegmentedControl } from "./SegmentedControl.js";

const options = [
  { value: "year", label: "This year" },
  { value: "compare", label: "Against my birth chart" },
] as const;

function Controlled({ onChange = () => {} }: { onChange?: (value: string) => void }) {
  const [value, setValue] = useState<"year" | "compare">("year");
  return (
    <SegmentedControl
      label="View"
      options={options}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange(next);
      }}
    />
  );
}

describe("SegmentedControl", () => {
  it("renders a named group of toggle buttons with the selected one pressed", () => {
    render(<SegmentedControl label="View" options={options} value="compare" onChange={() => {}} />);
    const group = screen.getByRole("group", { name: "View" });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "This year", pressed: false })).toHaveAttribute("type", "button");
    expect(screen.getByRole("button", { name: "Against my birth chart", pressed: true })).toBeInTheDocument();
  });

  it("selects an option on click", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "Against my birth chart" }));
    expect(onChange).toHaveBeenCalledWith("compare");
    expect(screen.getByRole("button", { name: "Against my birth chart" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "This year" })).toHaveAttribute("aria-pressed", "false");
  });

  it("does not call onChange for the option already selected", async () => {
    const onChange = vi.fn();
    render(<SegmentedControl label="View" options={options} value="year" onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "This year" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("reaches every option with Tab and selects with Enter and Space", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    await user.tab();
    expect(screen.getByRole("button", { name: "This year" })).toHaveFocus();
    await user.tab();
    const compare = screen.getByRole("button", { name: "Against my birth chart" });
    expect(compare).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(compare).toHaveAttribute("aria-pressed", "true");
    await user.tab({ shift: true });
    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "This year" })).toHaveAttribute("aria-pressed", "true");
    expect(onChange.mock.calls).toEqual([["compare"], ["year"]]);
  });

  it("disables every option, removing them from the tab order", async () => {
    const onChange = vi.fn();
    render(
      <>
        <SegmentedControl label="View" options={options} value="year" onChange={onChange} disabled />
        <button type="button">After</button>
      </>
    );
    expect(screen.getByRole("button", { name: "This year" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Against my birth chart" })).toBeDisabled();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Against my birth chart" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("switches between the segmented and chips appearances and merges className", () => {
    const { rerender } = render(
      <SegmentedControl label="View" options={options} value="year" onChange={() => {}} className="max-w-md" />
    );
    const group = screen.getByRole("group", { name: "View" });
    expect(group).toHaveClass("grid", "border", "max-w-md");
    rerender(<SegmentedControl label="View" options={options} value="year" onChange={() => {}} appearance="chips" />);
    expect(group).toHaveClass("flex", "flex-wrap");
    expect(group).not.toHaveClass("grid");
    expect(screen.getByRole("button", { name: "This year" })).toHaveClass("rounded-full");
  });

  it("gives every option a 44px touch target and the shared focus ring", () => {
    render(<SegmentedControl label="View" options={options} value="year" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "This year" })).toHaveClass("min-h-11", "focus-ring");
  });
});
