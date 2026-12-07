import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { LinkProps } from "../types.js";
import { NavLink } from "./NavLink.js";

function PrefetchLink({ prefetch, ...props }: LinkProps & { prefetch?: boolean }) {
  return <a data-prefetch={String(prefetch)} {...props} />;
}

describe("NavLink", () => {
  it("renders a plain anchor by default", () => {
    render(<NavLink href="/journal">Journal</NavLink>);
    expect(screen.getByRole("link", { name: "Journal" })).toHaveAttribute("href", "/journal");
  });

  it("marks the active link and only dims inactive links on hover", () => {
    render(
      <>
        <NavLink href="/a" active>
          Active
        </NavLink>
        <NavLink href="/b">Inactive</NavLink>
      </>
    );
    const active = screen.getByRole("link", { name: "Active" });
    expect(active).toHaveAttribute("aria-current", "page");
    expect(active).not.toHaveClass("hover:text-arcana-mist");
    expect(screen.getByRole("link", { name: "Inactive" })).toHaveClass("text-arcana-muted", "hover:text-arcana-mist");
  });

  it("accepts the link component's own props, like next/link's prefetch", () => {
    // Also a type-level check: `prefetch` must be allowed by NavLinkProps.
    render(
      <NavLink href="/journal" linkComponent={PrefetchLink} prefetch={false}>
        Journal
      </NavLink>
    );
    expect(screen.getByRole("link", { name: "Journal" })).toHaveAttribute("data-prefetch", "false");
  });

  it("lets className replace the conflicting base classes", () => {
    render(
      <NavLink href="/journal" className="text-sm text-arcana-parchment">
        Journal
      </NavLink>
    );
    const link = screen.getByRole("link", { name: "Journal" });
    expect(link).toHaveClass("text-sm", "text-arcana-parchment", "uppercase");
    expect(link).not.toHaveClass("text-xs");
    expect(link).not.toHaveClass("text-arcana-muted");
  });

  it("keeps the active colour when className sets a text colour", () => {
    render(
      <NavLink href="/journal" active className="text-arcana-parchment">
        Journal
      </NavLink>
    );
    const link = screen.getByRole("link", { name: "Journal" });
    expect(link).toHaveClass("text-arcana-accent");
    expect(link).not.toHaveClass("text-arcana-parchment");
  });

  it("has a 44px touch target and never wraps its label", () => {
    render(<NavLink href="/chart">Birth chart</NavLink>);
    expect(screen.getByRole("link", { name: "Birth chart" })).toHaveClass(
      "inline-flex",
      "min-h-11",
      "whitespace-nowrap"
    );
  });

  it("does not mark an inactive link as current", () => {
    render(<NavLink href="/journal">Journal</NavLink>);
    expect(screen.getByRole("link", { name: "Journal" })).not.toHaveAttribute("aria-current");
  });

  it("is reached with Tab and followed with Enter", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <>
        <NavLink href="/transits">Transits</NavLink>
        <NavLink href="/journal" active onClick={onClick}>
          Journal
        </NavLink>
      </>
    );
    await user.tab();
    expect(screen.getByRole("link", { name: "Transits" })).toHaveFocus();
    await user.tab();
    const journal = screen.getByRole("link", { name: "Journal" });
    expect(journal).toHaveFocus();
    expect(journal).toHaveClass("focus-ring");
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("passes anchor attributes and handlers through the link component", async () => {
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <NavLink
        href="https://example.com"
        linkComponent={PrefetchLink}
        target="_blank"
        rel="noreferrer"
        onClick={onClick}
      >
        External
      </NavLink>
    );
    const link = screen.getByRole("link", { name: "External" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer");
    await userEvent.click(link);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("restyles the active link with aria-[current=page] utilities in className", () => {
    render(
      <NavLink href="/journal" active className="aria-[current=page]:underline">
        Journal
      </NavLink>
    );
    expect(screen.getByRole("link", { name: "Journal", current: "page" })).toHaveClass(
      "aria-[current=page]:underline",
      "text-arcana-accent"
    );
  });

  it("keeps aria-current on the active link whatever props say", () => {
    render(
      <NavLink href="/journal" active aria-current={undefined}>
        Journal
      </NavLink>
    );
    expect(screen.getByRole("link", { name: "Journal" })).toHaveAttribute("aria-current", "page");
  });
});
