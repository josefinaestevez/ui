import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Card, cardVariants } from "./Card.js";

describe("Card", () => {
  it("renders a div with the default surface", () => {
    const { container } = render(<Card>Body</Card>);
    const card = container.firstElementChild;
    expect(card?.tagName).toBe("DIV");
    expect(card).toHaveClass(
      "rounded-xl",
      "border-arcana-accent/15",
      "bg-arcana-ink/80",
      "p-5"
    );
    expect(card).not.toHaveAttribute("aria-labelledby");
  });

  it("applies the muted and accent variants", () => {
    const { container, rerender } = render(<Card variant="muted">Body</Card>);
    expect(container.firstElementChild).toHaveClass(
      "border-arcana-accent/10",
      "bg-arcana-ink/40"
    );
    rerender(<Card variant="accent">Body</Card>);
    expect(container.firstElementChild).toHaveClass(
      "border-arcana-accent/25",
      "bg-arcana-accent/5"
    );
    expect(container.firstElementChild).not.toHaveClass("bg-arcana-ink/80");
  });

  it("renders as an article labelled by its title", () => {
    render(
      <Card as="article" eyebrow="Strong" title="Saturn square natal Sun">
        Body
      </Card>
    );
    const article = screen.getByRole("article", {
      name: "Saturn square natal Sun",
    });
    expect(
      screen.getByRole("heading", { level: 3, name: "Saturn square natal Sun" })
    ).toBeInTheDocument();
    expect(article).toHaveTextContent("Strong");
  });

  it("makes a titled section a labelled region and honours headingLevel", () => {
    render(
      <Card as="section" title="Your summary" headingLevel={2}>
        Body
      </Card>
    );
    expect(
      screen.getByRole("region", { name: "Your summary" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Your summary" })
    ).toBeInTheDocument();
  });

  it("lets the caller override aria-labelledby", () => {
    render(
      <>
        <h2 id="external">External</h2>
        <Card as="section" title="Inner" aria-labelledby="external">
          Body
        </Card>
      </>
    );
    expect(
      screen.getByRole("region", { name: "External" })
    ).toBeInTheDocument();
  });

  it("renders list items inside a list", () => {
    render(
      <ul>
        <Card as="li">One</Card>
        <Card as="li">Two</Card>
      </ul>
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("forwards refs and merges className", () => {
    const ref = createRef<HTMLElement>();
    render(
      <Card ref={ref} className="mb-6">
        Body
      </Card>
    );
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current).toHaveClass("mb-6", "rounded-xl");
  });

  it("exposes cardVariants for links styled as cards", () => {
    expect(cardVariants({ variant: "muted" }).split(" ")).toEqual(
      expect.arrayContaining(["rounded-xl", "border-arcana-accent/10"])
    );
  });

  it("renders on the server without client code", () => {
    const html = renderToStaticMarkup(
      <Card as="article" eyebrow="Major Arcana" title="The Star">
        Hope
      </Card>
    );
    expect(html).toMatch(
      /^<article aria-labelledby="[^"]+" class="[^"]*rounded-xl/
    );
    expect(html).toContain("<h3");
  });

  it("keeps a caller's aria-label instead of labelling by the title", () => {
    render(
      <Card as="section" title="Title" aria-label="Override">
        Body
      </Card>
    );
    expect(
      screen.getByRole("region", { name: "Override" })
    ).not.toHaveAttribute("aria-labelledby");
  });

  it("lets className replace the conflicting base classes", () => {
    render(
      <Card
        as="section"
        title="Journal"
        className="p-0 sm:p-0 bg-arcana-accent/5"
      >
        Body
      </Card>
    );
    const card = screen.getByRole("region", { name: "Journal" });
    expect(card).toHaveClass(
      "p-0",
      "sm:p-0",
      "bg-arcana-accent/5",
      "border-arcana-accent/15"
    );
    expect(card).not.toHaveClass("p-5");
    expect(card).not.toHaveClass("sm:p-6");
    expect(card).not.toHaveClass("bg-arcana-ink/80");
  });

  it("merges a className passed to cardVariants", () => {
    const classes = cardVariants({ className: "p-3" }).split(" ");
    expect(classes).toContain("p-3");
    expect(classes).not.toContain("p-5");
  });
});
