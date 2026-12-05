import { render, screen } from "@testing-library/react";
import { Spinner } from "./Spinner.js";

describe("Spinner", () => {
  it("is labelled with a default name", () => {
    render(<Spinner />);
    expect(screen.getByRole("img", { name: "Loading" })).toBeInTheDocument();
  });

  it("rotates, and pulses instead under reduced motion", () => {
    render(<Spinner />);
    const spinner = screen.getByRole("img", { name: "Loading" });
    expect(spinner).toHaveClass("animate-spin", "motion-reduce:animate-pulse");
  });

  it("accepts a custom label and size", () => {
    render(<Spinner label="Shuffling" size={40} />);
    const spinner = screen.getByRole("img", { name: "Shuffling" });
    expect(spinner).toHaveAttribute("width", "40");
  });

  it("lets className replace the base animation", () => {
    render(<Spinner className="animate-pulse-glow" />);
    const spinner = screen.getByRole("img", { name: "Loading" });
    expect(spinner).toHaveClass("animate-pulse-glow");
    expect(spinner).not.toHaveClass("animate-spin");
  });
});
