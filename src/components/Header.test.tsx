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
    render(<Header brand="Veyra" className="px-2 sm:px-8" />);
    const header = screen.getByRole("banner");
    expect(header).toHaveClass("px-2", "sm:px-8", "py-1.5");
    expect(header).not.toHaveClass("px-4");
    expect(header).not.toHaveClass("sm:px-6");
  });

  describe("on narrow screens", () => {
    const threeItems = [
      { href: "/transits", label: "Transits" },
      { href: "/chart", label: "Birth chart", active: true },
      { href: "/journal", label: "Journal" },
    ];

    it("moves the nav to its own full-width row below sm, keeping the DOM order", () => {
      render(<Header brand="Phase" items={threeItems} actions={<button type="button">Sign in</button>} />);
      const header = screen.getByRole("banner");
      expect(header).toHaveClass("flex-wrap", "px-4", "gap-x-3", "sm:flex-nowrap", "sm:px-6", "sm:gap-x-6");
      const nav = screen.getByRole("navigation", { name: "Main" });
      expect(nav).toHaveClass("order-last", "w-full", "overflow-x-auto", "sm:order-none", "sm:w-auto");
      // Brand, nav, then actions in the DOM (and so in tab order).
      const [brand, ...links] = screen.getAllByRole("link");
      const signIn = screen.getByRole("button", { name: "Sign in" });
      expect(brand!.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(nav.compareDocumentPosition(signIn) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(links).toHaveLength(3);
      expect(signIn.parentElement).toHaveClass("shrink-0");
    });

    it("keeps nav labels on one line with 44px touch targets", () => {
      render(<Header brand="Phase" items={threeItems} />);
      const nav = screen.getByRole("navigation", { name: "Main" });
      for (const link of within(nav).getAllByRole("link")) {
        expect(link).toHaveClass("whitespace-nowrap", "min-h-11");
        expect(link.closest("li")).toHaveClass("shrink-0");
      }
      expect(screen.getByRole("link", { name: "Phase" })).toHaveClass("min-h-11", "shrink-0");
    });

    it("renders no actions wrapper when there are no actions", () => {
      render(<Header brand="Phase" items={threeItems} actions={false} />);
      // Only the brand link and the nav: no empty wrapper adding a flex gap.
      expect(screen.getByRole("banner").children).toHaveLength(2);
    });

    it("still renders a 0 action, like React would", () => {
      render(<Header brand="Phase" actions={0} />);
      expect(screen.getByRole("banner")).toHaveTextContent(/^Phase0$/);
    });
  });
});
