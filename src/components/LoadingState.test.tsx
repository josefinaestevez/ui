import { render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { LoadingState } from "./LoadingState.js";

describe("LoadingState", () => {
  it("announces its label in a status region and hides the spinner", async () => {
    render(<LoadingState label="Calculating…" />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Calculating…"));
    // Shown once, in the region itself.
    expect(screen.getAllByText("Calculating…")).toHaveLength(1);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("sizes the spinner", () => {
    const { container } = render(<LoadingState label="Loading" size={24} />);
    expect(container.querySelector("svg")).toHaveAttribute("width", "24");
  });

  it("merges className last", () => {
    const { container } = render(<LoadingState label="Loading" className="py-4" />);
    expect(container.firstChild).toHaveClass("py-4");
    expect(container.firstChild).not.toHaveClass("py-16");
  });

  it("mounts the status region empty, then adds the label, so it is announced", () => {
    const html = renderToString(<LoadingState label="Calculating…" />);
    expect(html).toMatch(/role="status"[^>]*><\/p>/);
  });
});
