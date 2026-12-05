import { render, screen, within } from "@testing-library/react";
import type { LinkProps } from "../types.js";
import { Header } from "./Header.js";

function TestLink(props: LinkProps) {
  return <a data-router-link {...props} />;
}

describe("Header", () => {
  const items = [
    { href: "/the-tarot", label: "The Tarot" },
    { href: "/journal", label: "Journal", active: true },
  ];

  it("renders the brand and nav items with plain anchors by default", () => {
    render(<Header brand="Veyra" brandLabel="Veyra — home" items={items} />);
    expect(screen.getByRole("link", { name: "Veyra — home" })).toHaveAttribute("href", "/");
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getAllByRole("link")).toHaveLength(2);
  });

  it("renders every link through the injected link component", () => {
    render(<Header brand="Veyra" items={items} linkComponent={TestLink} />);
    for (const link of screen.getAllByRole("link")) {
      expect(link).toHaveAttribute("data-router-link");
    }
  });

  it("marks the active item with aria-current", () => {
    render(<Header brand="Veyra" items={items} />);
    expect(screen.getByRole("link", { name: "Journal" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "The Tarot" })).not.toHaveAttribute("aria-current");
  });

  it("gives the brand link and every nav link the shared focus ring", () => {
    render(<Header brand="Veyra" brandLabel="Veyra — home" items={items} />);
    expect(screen.getByRole("link", { name: "Veyra — home" })).toHaveClass("focus-ring");
    for (const link of screen.getAllByRole("link")) {
      expect(link).toHaveClass("focus-ring");
    }
  });

  it("renders the actions slot", () => {
    render(<Header brand="Veyra" actions={<button type="button">Sign in</button>} />);
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("is not fixed by default and can opt in with fixed", () => {
    const { container, rerender } = render(<Header brand="Veyra" />);
    expect(container.querySelector("header")).not.toHaveClass("fixed");
    rerender(<Header brand="Veyra" fixed />);
    expect(container.querySelector("header")).toHaveClass("fixed", "top-0");
  });

  it("passes linkProps through to the link component", () => {
    function PrefetchLink({ prefetch, ...props }: LinkProps & { prefetch?: boolean }) {
      return <a data-prefetch={String(prefetch)} {...props} />;
    }
    render(
      <Header
        brand="Veyra"
        items={[{ href: "/journal", label: "Journal", linkProps: { prefetch: false } }]}
        linkComponent={PrefetchLink}
      />,
    );
    expect(screen.getByRole("link", { name: "Journal" })).toHaveAttribute("data-prefetch", "false");
  });

  it("types linkProps from the link component", () => {
    // @ts-expect-error a plain <a> has no prefetch prop
    render(<Header brand="Veyra" items={[{ href: "/j", label: "J", linkProps: { prefetch: false } }]} />);
    expect(screen.getByRole("link", { name: "J" })).toBeInTheDocument();
  });

  it("lets className replace the conflicting base classes", () => {
    render(<Header brand="Veyra" className="px-4 sm:px-6" />);
    const header = screen.getByRole("banner");
    expect(header).toHaveClass("px-4", "sm:px-6", "py-4");
    expect(header).not.toHaveClass("px-6");
  });
});
