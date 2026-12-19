import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { LinkProps } from "../types.js";
import { NotFound } from "./NotFound.js";

function RouterLink({ prefetch, ...props }: LinkProps & { prefetch?: boolean }) {
  return <a data-router="true" data-prefetch={String(prefetch)} {...props} />;
}

describe("NotFound", () => {
  it("renders a single h1 with the title and no landmark", () => {
    const { container } = render(<NotFound title="Page not found" homeLabel="Back home" />);
    expect(screen.getAllByRole("heading")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Page not found" })).toBeInTheDocument();
    expect(screen.queryByRole("main")).not.toBeInTheDocument();
    expect(container.querySelector("main")).toBeNull();
  });

  it("links home to / by default and to homeHref when given", () => {
    const { rerender } = render(<NotFound title="Lost" homeLabel="Back home" />);
    expect(screen.getByRole("link", { name: "Back home" })).toHaveAttribute("href", "/");
    rerender(<NotFound title="Lost" homeLabel="Volver" homeHref="/es" />);
    expect(screen.getByRole("link", { name: "Volver" })).toHaveAttribute("href", "/es");
  });

  it("styles the home link as a button", () => {
    render(<NotFound title="Lost" homeLabel="Back home" />);
    expect(screen.getByRole("link", { name: "Back home" })).toHaveClass("bg-accent", "focus-ring");
  });

  it("shows the message", () => {
    render(<NotFound title="Lost" message="That page moved." homeLabel="Home" />);
    expect(screen.getByText("That page moved.")).toBeInTheDocument();
  });

  it("renders no empty paragraphs for an empty message or code", () => {
    const { container } = render(<NotFound title="Lost" message="" code="" homeLabel="Home" />);
    expect(container.querySelectorAll("p")).toHaveLength(0);
  });

  it("shows 404 by default, hidden from assistive technology, and a custom code", () => {
    const { rerender } = render(<NotFound title="Lost" homeLabel="Home" />);
    expect(screen.getByText("404")).toHaveAttribute("aria-hidden", "true");
    rerender(<NotFound title="Lost" homeLabel="Home" code="500" />);
    expect(screen.queryByText("404")).not.toBeInTheDocument();
    expect(screen.getByText("500")).toBeInTheDocument();
  });

  it("omits the code when it is null", () => {
    render(<NotFound title="Lost" homeLabel="Home" code={null} />);
    expect(screen.queryByText("404")).not.toBeInTheDocument();
  });

  it("renders the home link through linkComponent, with its own props", () => {
    render(<NotFound title="Lost" homeLabel="Home" linkComponent={RouterLink} />);
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("data-router", "true");
  });

  it("renders extra links from children, in tab order after the home link", async () => {
    const user = userEvent.setup();
    render(
      <NotFound title="Lost" homeLabel="Home">
        <a href="/help">Help</a>
      </NotFound>
    );
    await user.tab();
    expect(screen.getByRole("link", { name: "Home" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "Help" })).toHaveFocus();
  });

  it("merges className last", () => {
    const { container } = render(<NotFound title="Lost" homeLabel="Home" className="py-8" />);
    expect(container.firstElementChild).toHaveClass("py-8");
    expect(container.firstElementChild).not.toHaveClass("py-24");
  });
});
