import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { LinkProps } from "../types.js";
import { Header, type HeaderNavItem } from "./Header.js";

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

  it("tabs through the brand, the nav items in order, then the actions, each with the focus ring", async () => {
    const user = userEvent.setup();
    render(
      <Header
        brand="Phase"
        brandLabel="Phase — home"
        items={[
          { href: "/transits", label: "Transits" },
          { href: "/chart", label: "Birth chart", active: true },
          { href: "/journal", label: "Journal" },
        ]}
        actions={<button type="button">Sign in</button>}
      />
    );
    const expected = [
      screen.getByRole("link", { name: "Phase — home" }),
      screen.getByRole("link", { name: "Transits" }),
      screen.getByRole("link", { name: "Birth chart" }),
      screen.getByRole("link", { name: "Journal" }),
      screen.getByRole("button", { name: "Sign in" }),
    ];
    for (const element of expected) {
      await user.tab();
      expect(element).toHaveFocus();
      if (element.localName === "a") expect(element).toHaveClass("focus-ring");
    }
    await user.keyboard("{Shift>}{Tab}{/Shift}");
    expect(screen.getByRole("link", { name: "Journal" })).toHaveFocus();
  });

  it("uses a custom brand href and nav label", () => {
    render(<Header brand="Veyra" brandHref="/home" navLabel="Primary" items={items} />);
    expect(screen.getByRole("link", { name: "Veyra" })).toHaveAttribute("href", "/home");
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();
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
        items={[
          {
            href: "/journal",
            label: "Journal",
            linkProps: { prefetch: false },
          },
        ]}
        linkComponent={PrefetchLink}
      />
    );
    expect(screen.getByRole("link", { name: "Journal" })).toHaveAttribute("data-prefetch", "false");
  });

  it("types linkProps from the link component", () => {
    render(
      <Header
        brand="Veyra"
        // @ts-expect-error a plain <a> has no prefetch prop
        items={[{ href: "/j", label: "J", linkProps: { prefetch: false } }]}
      />
    );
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

    it("moves the nav to its own full-width row below sm, keeping the actions from shrinking", () => {
      render(<Header brand="Phase" items={threeItems} actions={<button type="button">Sign in</button>} />);
      const header = screen.getByRole("banner");
      expect(header).toHaveClass("flex-wrap", "px-4", "gap-x-3", "sm:flex-nowrap", "sm:px-6", "sm:gap-x-6");
      const nav = screen.getByRole("navigation", { name: "Main" });
      expect(nav).toHaveClass("order-last", "w-full", "overflow-x-auto", "sm:order-none", "sm:w-auto");
      // Only the nav's visual row changes; the DOM and tab order is covered by the Tab test above.
      const signIn = screen.getByRole("button", { name: "Sign in" });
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

    it("has no menu button without menuLabel", () => {
      render(<Header brand="Phase" items={threeItems} />);
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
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

  describe("with menuLabel", () => {
    const threeItems = [
      { href: "/transits", label: "Transits" },
      { href: "/chart", label: "Birth chart", active: true },
      { href: "/journal", label: "Journal" },
    ];
    function renderMenu() {
      return render(
        <Header
          brand="Phase"
          brandLabel="Phase — home"
          items={threeItems}
          menuLabel="Menu"
          actions={<button type="button">Sign in</button>}
        />
      );
    }

    it("collapses the nav below sm behind a closed menu button, shown inline from sm", () => {
      renderMenu();
      const button = screen.getByRole("button", { name: "Menu" });
      expect(button).toHaveAttribute("aria-expanded", "false");
      expect(button).toHaveClass("sm:hidden", "size-11");
      const nav = screen.getByRole("navigation", { name: "Main", hidden: true });
      expect(button).toHaveAttribute("aria-controls", nav.id);
      expect(nav).toHaveClass("hidden", "sm:block");
    });

    it("shows menuOnly items only below sm", () => {
      render(
        <Header
          brand="Phase"
          items={[...threeItems, { href: "/glossary", label: "Glossary", menuOnly: true }]}
          menuLabel="Menu"
        />
      );
      const glossary = screen.getByRole("link", { name: "Glossary", hidden: true }).closest("li");
      expect(glossary).toHaveClass("sm:hidden");
      expect(screen.getByRole("link", { name: "Journal", hidden: true }).closest("li")).not.toHaveClass("sm:hidden");
    });

    it("opens and closes with the button", async () => {
      const user = userEvent.setup();
      renderMenu();
      const button = screen.getByRole("button", { name: "Menu" });
      await user.click(button);
      expect(button).toHaveAttribute("aria-expanded", "true");
      // The nav shows through group-data-[menu-open]/header:block (checked in the browser story).
      const header = screen.getByRole("banner");
      expect(header).toHaveAttribute("data-menu-open");
      expect(screen.getByRole("navigation", { name: "Main" })).toHaveClass("group-data-[menu-open]/header:block");
      await user.click(button);
      expect(button).toHaveAttribute("aria-expanded", "false");
      expect(header).not.toHaveAttribute("data-menu-open");
    });

    it("tabs from the open menu button into the links, then the actions", async () => {
      const user = userEvent.setup();
      renderMenu();
      await user.click(screen.getByRole("button", { name: "Menu" }));
      const expected = [
        screen.getByRole("link", { name: "Transits" }),
        screen.getByRole("link", { name: "Birth chart" }),
        screen.getByRole("link", { name: "Journal" }),
        screen.getByRole("button", { name: "Sign in" }),
      ];
      for (const element of expected) {
        await user.tab();
        expect(element).toHaveFocus();
      }
    });

    it("closes on Escape and returns focus to the button", async () => {
      const user = userEvent.setup();
      renderMenu();
      const button = screen.getByRole("button", { name: "Menu" });
      await user.click(button);
      await user.tab();
      expect(screen.getByRole("link", { name: "Transits" })).toHaveFocus();
      await user.keyboard("{Escape}");
      expect(button).toHaveAttribute("aria-expanded", "false");
      expect(button).toHaveFocus();
    });

    it("closes when a link is chosen or on a click outside the header", async () => {
      const user = userEvent.setup();
      render(
        <>
          <Header brand="Phase" items={threeItems} menuLabel="Menu" />
          <p>Page</p>
        </>
      );
      const button = screen.getByRole("button", { name: "Menu" });
      await user.click(button);
      await user.click(screen.getByRole("link", { name: "Journal" }));
      expect(button).toHaveAttribute("aria-expanded", "false");
      await user.click(button);
      await user.click(screen.getByText("Page"));
      expect(button).toHaveAttribute("aria-expanded", "false");
    });

    it("opens and closes with Enter and Space", async () => {
      const user = userEvent.setup();
      renderMenu();
      const button = screen.getByRole("button", { name: "Menu" });
      await user.tab();
      await user.tab();
      expect(button).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(button).toHaveAttribute("aria-expanded", "true");
      await user.keyboard(" ");
      expect(button).toHaveAttribute("aria-expanded", "false");
    });

    it("closes when any link in the header is chosen, the brand included", async () => {
      const user = userEvent.setup();
      renderMenu();
      const button = screen.getByRole("button", { name: "Menu" });
      await user.click(button);
      await user.click(screen.getByRole("link", { name: "Phase — home" }));
      expect(button).toHaveAttribute("aria-expanded", "false");
    });

    it("closes when focus leaves the header", async () => {
      const user = userEvent.setup();
      render(
        <>
          <Header brand="Phase" items={threeItems} menuLabel="Menu" />
          <button type="button">Next</button>
        </>
      );
      const button = screen.getByRole("button", { name: "Menu" });
      await user.click(button);
      for (let i = 0; i < 4; i++) await user.tab();
      expect(screen.getByRole("button", { name: "Next" })).toHaveFocus();
      expect(button).toHaveAttribute("aria-expanded", "false");
    });

    it("closes when the window widens until the button is hidden, whatever the breakpoint", async () => {
      const user = userEvent.setup();
      renderMenu();
      const button = screen.getByRole("button", { name: "Menu" });
      await user.click(button);
      // Still shown: a resize alone doesn't close it.
      act(() => window.dispatchEvent(new Event("resize")));
      expect(button).toHaveAttribute("aria-expanded", "true");
      // jsdom has no stylesheet, so hide the button as `sm:hidden` would.
      button.style.display = "none";
      act(() => window.dispatchEvent(new Event("resize")));
      expect(button).toHaveAttribute("aria-expanded", "false");
      expect(screen.getByRole("banner")).not.toHaveAttribute("data-menu-open");
    });

    it("closes when the button is hidden without a window resize (ResizeObserver)", async () => {
      const callbacks: (() => void)[] = [];
      const disconnect = vi.fn();
      vi.stubGlobal(
        "ResizeObserver",
        class {
          constructor(callback: () => void) {
            callbacks.push(callback);
          }
          observe() {}
          disconnect = disconnect;
        }
      );
      try {
        const user = userEvent.setup();
        renderMenu();
        const button = screen.getByRole("button", { name: "Menu" });
        await user.click(button);
        expect(callbacks).toHaveLength(1);
        // E.g. the browser's default font size moved a rem breakpoint: the button hides, the window keeps its size.
        button.style.display = "none";
        act(() => callbacks[0]!());
        expect(button).toHaveAttribute("aria-expanded", "false");
        expect(disconnect).toHaveBeenCalled();
      } finally {
        vi.unstubAllGlobals();
      }
    });

    it("ignores an Escape outside the header or one already handled", async () => {
      const user = userEvent.setup();
      render(
        <>
          <Header
            brand="Phase"
            items={threeItems}
            menuLabel="Menu"
            actions={<input aria-label="Search" onKeyDown={(event) => event.preventDefault()} />}
          />
          <button type="button">Next</button>
        </>
      );
      const button = screen.getByRole("button", { name: "Menu" });
      await user.click(button);
      await user.click(screen.getByRole("textbox", { name: "Search" }));
      await user.keyboard("{Escape}");
      expect(button).toHaveAttribute("aria-expanded", "true");
      expect(screen.getByRole("textbox", { name: "Search" })).toHaveFocus();
    });

    it("clears data-menu-open when the button goes away while open", async () => {
      const user = userEvent.setup();
      const { rerender } = renderMenu();
      await user.click(screen.getByRole("button", { name: "Menu" }));
      rerender(<Header brand="Phase" items={threeItems} />);
      expect(screen.getByRole("banner")).not.toHaveAttribute("data-menu-open");
    });

    describe("with menuContent", () => {
      const account = (
        <div>
          <p>you@example.com</p>
          <a href="/journal">My journal</a>
          <button type="button">Sign out</button>
        </div>
      );

      it("puts it in the menu after the links, only below sm", async () => {
        const user = userEvent.setup();
        render(
          <Header
            brand="Phase"
            items={threeItems}
            menuLabel="Menu"
            menuContent={account}
            actions={<button type="button">Account</button>}
          />
        );
        await user.click(screen.getByRole("button", { name: "Menu" }));
        const nav = screen.getByRole("navigation", { name: "Main" });
        const signOut = within(nav).getByRole("button", { name: "Sign out" });
        expect(signOut.closest("nav > div")).toHaveClass("sm:hidden");
        expect(nav).toHaveClass("sm:block");
        const expected = [
          screen.getByRole("link", { name: "Transits" }),
          screen.getByRole("link", { name: "Birth chart" }),
          screen.getByRole("link", { name: "Journal" }),
          screen.getByRole("link", { name: "My journal" }),
          signOut,
          screen.getByRole("button", { name: "Account" }),
        ];
        for (const element of expected) {
          await user.tab();
          expect(element).toHaveFocus();
        }
      });

      it("shows the menu button without items, and hides the nav from sm", async () => {
        const user = userEvent.setup();
        render(<Header brand="Phase" menuLabel="Menu" menuContent={account} />);
        const button = screen.getByRole("button", { name: "Menu" });
        await user.click(button);
        const nav = screen.getByRole("navigation", { name: "Main" });
        expect(button).toHaveAttribute("aria-controls", nav.id);
        expect(nav).toHaveClass("sm:hidden");
        expect(within(nav).queryByRole("list")).not.toBeInTheDocument();
        await user.click(within(nav).getByRole("link", { name: "My journal" }));
        expect(button).toHaveAttribute("aria-expanded", "false");
      });

      it("hides the nav from sm when every item is menu-only", () => {
        render(
          <Header
            brand="Phase"
            items={[{ href: "/glossary", label: "Glossary", menuOnly: true }]}
            menuLabel="Menu"
            menuContent={account}
          />
        );
        expect(screen.getByRole("navigation", { name: "Main", hidden: true })).toHaveClass("sm:hidden");
      });

      it("is ignored without menuLabel, and an empty one adds no menu", () => {
        const { rerender } = render(<Header brand="Phase" menuContent={account} />);
        expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
        rerender(<Header brand="Phase" menuLabel="Menu" menuContent={false} />);
        expect(screen.queryByRole("button", { name: "Menu" })).not.toBeInTheDocument();
      });
    });

    it("shows no menu button without items", () => {
      render(<Header brand="Phase" menuLabel="Menu" />);
      expect(screen.queryByRole("button", { name: "Menu" })).not.toBeInTheDocument();
    });
  });

  it("renders two items with the same href without a key warning", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Header
        brand="Veyra"
        items={[
          { href: "/", label: "Home" },
          { href: "/", label: "Start" },
        ]}
      />
    );
    expect(screen.getByRole("link", { name: "Start" })).toBeInTheDocument();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("keeps each link's element when an item is added before it", () => {
    const { rerender } = render(<Header brand="Veyra" items={[{ href: "/journal", label: "Journal" }]} />);
    const journal = screen.getByRole("link", { name: "Journal" });
    rerender(
      <Header
        brand="Veyra"
        items={[
          { href: "/", label: "Home" },
          { href: "/journal", label: "Journal" },
        ]}
      />
    );
    expect(screen.getByRole("link", { name: "Journal" })).toBe(journal);
  });

  it("accepts HeaderNavItem[] (typed for a plain <a>) with a custom link component", () => {
    function PrefetchLink({ prefetch, ...props }: LinkProps & { prefetch?: boolean }) {
      return <a data-prefetch={String(prefetch)} {...props} />;
    }
    const list: HeaderNavItem[] = [{ href: "/privacy", label: "Privacy" }];
    render(<Header brand="Veyra" linkComponent={PrefetchLink} items={list} />);
    expect(screen.getByRole("link", { name: "Privacy" })).toHaveAttribute("data-prefetch");
  });
});
