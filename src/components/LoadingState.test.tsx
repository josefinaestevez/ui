import { render, screen } from "@testing-library/react";
import { LoadingState } from "./LoadingState.js";

describe("LoadingState", () => {
  it("announces its label in a status region and hides the spinner", () => {
    render(<LoadingState label="Calculating…" />);
    expect(screen.getByRole("status")).toHaveTextContent("Calculating…");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("sizes the spinner", () => {
    const { container } = render(<LoadingState label="Loading" size={24} />);
    expect(container.querySelector("svg")).toHaveAttribute("width", "24");
  });

  it("merges className last", () => {
    render(<LoadingState label="Loading" className="py-4" />);
    expect(screen.getByRole("status")).toHaveClass("py-4");
    expect(screen.getByRole("status")).not.toHaveClass("py-16");
  });
});
