import { render, screen } from "@testing-library/react";
import { Spinner } from "./Spinner.js";

describe("Spinner", () => {
  it("announces a status with a default label", () => {
    render(<Spinner />);
    expect(screen.getByRole("status", { name: "Loading" })).toHaveClass("animate-spin");
  });

  it("accepts a custom label and size", () => {
    render(<Spinner label="Shuffling" size={40} />);
    const spinner = screen.getByRole("status", { name: "Shuffling" });
    expect(spinner).toHaveAttribute("width", "40");
  });
});
