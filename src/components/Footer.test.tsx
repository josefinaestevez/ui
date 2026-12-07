import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { LinkProps } from "../types.js";
import { Footer, type FooterLink } from "./Footer.js";

function TestLink(props: LinkProps) {
  return <a data-router-link {...props} />;
}

describe("Footer", () => {
  it("renders internal links through the injected link component", () => {
    render(<Footer links={[{ href: "/feedback", label: "Feedback" }]} linkComponent={TestLink} />);
    expect(screen.getByRole("link", { name: "Feedback" })).toHaveAttribute("data-router-link");
  });

  it("tabs through the slot, then the footer links, each with the focus ring", async () => {
    const user = userEvent.setup();
    render(
      <Footer
        links={[
          { href: "/feedback", label: "Feedback" },
          { href: "/privacy", label: "Privacy" },
        ]}
      >
        <button type="button">EN</button>
      </Footer>
    );
    await user.tab();
    expect(screen.getByRole("button", { name: "EN" })).toHaveFocus();
    for (const name of ["Feedback", "Privacy"]) {
      await user.tab();
      const link = screen.getByRole("link", { name });
      expect(link).toHaveFocus();
      expect(link).toHaveClass("focus-ring");
    }
  });

  it("renders only the children slot by default", () => {
    render(<Footer>slot</Footer>);
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(screen.getByText("slot")).toBeInTheDocument();
  });

  it("is not fixed by default and can opt in with fixed", () => {
    const { container, rerender } = render(<Footer />);
    expect(container.querySelector("footer")).not.toHaveClass("fixed");
    rerender(<Footer fixed />);
    expect(container.querySelector("footer")).toHaveClass("fixed", "bottom-0");
  });

  it("lets className replace the conflicting base classes", () => {
    render(<Footer className="px-4 bg-arcana-ink" />);
    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveClass("px-4", "py-2", "bg-arcana-ink");
    expect(footer).not.toHaveClass("px-6");
    expect(footer).not.toHaveClass("bg-arcana-ink/80");
  });

  it("gives every link a 44px touch target", () => {
    render(<Footer links={[{ href: "/feedback", label: "Feedback" }]} />);
    for (const link of screen.getAllByRole("link")) {
      expect(link).toHaveClass("min-h-11");
    }
  });

  it("keeps a footer with only children at least one touch target tall", () => {
    render(<Footer>© 2026</Footer>);
    expect(screen.getByText("© 2026")).toHaveClass("min-h-11");
  });

  it("passes linkProps through to the link component", () => {
    function PrefetchLink({ prefetch, ...props }: LinkProps & { prefetch?: boolean }) {
      return <a data-prefetch={String(prefetch)} {...props} />;
    }
    render(
      <Footer
        linkComponent={PrefetchLink}
        links={[
          { href: "/privacy", label: "Privacy", linkProps: { prefetch: false } },
          { href: "/feedback", label: "Feedback" },
        ]}
      />
    );
    expect(screen.getByRole("link", { name: "Privacy" })).toHaveAttribute("data-prefetch", "false");
    expect(screen.getByRole("link", { name: "Feedback" })).toHaveAttribute("data-prefetch", "undefined");
  });

  it("types linkProps from the link component", () => {
    render(
      <Footer
        // @ts-expect-error a plain <a> has no prefetch prop
        links={[{ href: "/p", label: "P", linkProps: { prefetch: false } }]}
      />
    );
    expect(screen.getByRole("link", { name: "P" })).toBeInTheDocument();
  });

  it("keeps href, className and the label over linkProps", () => {
    render(
      <Footer
        links={[
          {
            href: "/privacy",
            label: "Privacy",
            linkProps: { href: "/other", className: "x" } as Record<string, string>,
          },
        ]}
      />
    );
    const link = screen.getByRole("link", { name: "Privacy" });
    expect(link).toHaveAttribute("href", "/privacy");
    expect(link).not.toHaveClass("x");
  });

  it("renders two links to the same href without a key warning", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Footer
        links={[
          { href: "/", label: "Home" },
          { href: "/", label: "Start" },
        ]}
      />
    );
    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("accepts FooterLink[] (typed for a plain <a>) with a custom link component", () => {
    function PrefetchLink({ prefetch, ...props }: LinkProps & { prefetch?: boolean }) {
      return <a data-prefetch={String(prefetch)} {...props} />;
    }
    const list: FooterLink[] = [{ href: "/privacy", label: "Privacy" }];
    render(<Footer linkComponent={PrefetchLink} links={list} />);
    expect(screen.getByRole("link", { name: "Privacy" })).toHaveAttribute("data-prefetch");
  });
});
