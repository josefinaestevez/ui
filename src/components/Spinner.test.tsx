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

  it("defaults to 24px", () => {
    render(<Spinner />);
    const spinner = screen.getByRole("img", { name: "Loading" });
    expect(spinner).toHaveAttribute("width", "24");
    expect(spinner).toHaveAttribute("height", "24");
  });

  it("is not a live region, so it doesn't announce itself repeatedly", () => {
    render(<Spinner />);
    const spinner = screen.getByRole("img", { name: "Loading" });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(spinner).not.toHaveAttribute("aria-live");
  });

  it("can be hidden from assistive tech when its context already says it's loading", () => {
    render(<Spinner aria-hidden />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("passes other SVG attributes through", () => {
    render(<Spinner data-state="loading" className="text-arcana-accent" />);
    const spinner = screen.getByRole("img", { name: "Loading" });
    expect(spinner).toHaveAttribute("data-state", "loading");
    // A class that doesn't conflict is added; the animation stays.
    expect(spinner).toHaveClass("text-arcana-accent", "animate-spin");
  });
});

