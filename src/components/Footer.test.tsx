import { render, screen, within } from "@testing-library/react";
import type { LinkProps } from "../types.js";
import { Footer, MORE_BY_JOSEFINA } from "./Footer.js";

function TestLink(props: LinkProps) {
  return <a data-router-link {...props} />;
}

describe("Footer", () => {
  it("renders internal links through the injected link component", () => {
    render(<Footer links={[{ href: "/feedback", label: "Feedback" }]} linkComponent={TestLink} />);
    expect(screen.getByRole("link", { name: "Feedback" })).toHaveAttribute("data-router-link");
  });

  it("renders the configurable More by Josefina list", () => {
    const others = MORE_BY_JOSEFINA.filter((project) => project.label !== "Veyra");
    render(<Footer moreBy={others} />);
    const nav = screen.getByRole("navigation", { name: "More by Josefina" });
    expect(within(nav).getAllByRole("link").map((link) => link.textContent)).toEqual(["Phase", "JOCHI"]);
    expect(screen.getByRole("link", { name: "Phase" })).toHaveAttribute("href", "https://phase-sandy.vercel.app");
  });

  it("gives every link the shared focus ring", () => {
    render(<Footer links={[{ href: "/feedback", label: "Feedback" }]} moreBy={MORE_BY_JOSEFINA} />);
    for (const link of screen.getAllByRole("link")) {
      expect(link).toHaveClass("focus-ring");
    }
  });

  it("omits the More by section by default", () => {
    render(<Footer>slot</Footer>);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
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
    expect(footer).toHaveClass("px-4", "py-4", "bg-arcana-ink");
    expect(footer).not.toHaveClass("px-6");
    expect(footer).not.toHaveClass("bg-arcana-ink/80");
  });
});
