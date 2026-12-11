import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { LinkProps } from "../types.js";
import { ErrorState } from "./ErrorState.js";

function RouterLink(props: LinkProps) {
  return <a data-router="true" {...props} />;
}

const base = { title: "Something went wrong", retryLabel: "Try again", homeLabel: "Back home" };

describe("ErrorState", () => {
  it("renders a single h1, the message in an alert region and no landmark", () => {
    const { container } = render(<ErrorState {...base} message="The page didn't load." onRetry={() => {}} />);
    expect(screen.getAllByRole("heading")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Something went wrong" })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("The page didn't load.");
    expect(container.querySelector("main")).toBeNull();
  });

  it("has no alert region without a message, or with an empty one", () => {
    const { rerender } = render(<ErrorState {...base} onRetry={() => {}} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    rerender(<ErrorState {...base} message="" onRetry={() => {}} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("retries with the button, by click and keyboard, before the home link in tab order", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<ErrorState {...base} onRetry={onRetry} />);
    await user.tab();
    const retry = screen.getByRole("button", { name: "Try again" });
    expect(retry).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    await user.click(retry);
    expect(onRetry).toHaveBeenCalledTimes(3);
    await user.tab();
    expect(screen.getByRole("link", { name: "Back home" })).toHaveFocus();
  });

  it("links home to / by default, to homeHref, and through linkComponent", () => {
    const { rerender } = render(<ErrorState {...base} onRetry={() => {}} />);
    expect(screen.getByRole("link", { name: "Back home" })).toHaveAttribute("href", "/");
    rerender(<ErrorState {...base} homeHref="/es" linkComponent={RouterLink} onRetry={() => {}} />);
    const link = screen.getByRole("link", { name: "Back home" });
    expect(link).toHaveAttribute("href", "/es");
    expect(link).toHaveAttribute("data-router", "true");
  });

  it("renders extra actions from children and merges className", () => {
    const { container } = render(
      <ErrorState {...base} onRetry={() => {}} className="py-12">
        <a href="/help">Help</a>
      </ErrorState>
    );
    expect(screen.getByRole("link", { name: "Help" })).toBeInTheDocument();
    expect(container.firstChild).toHaveClass("py-12");
    expect(container.firstChild).not.toHaveClass("py-24");
  });
});
