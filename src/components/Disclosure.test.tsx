import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Disclosure } from "./Disclosure.js";

function details(container: HTMLElement) {
  return container.querySelector("details") as HTMLDetailsElement;
}

// jsdom doesn't implement the keyboard activation browsers give a <summary> (a click on Enter
// keypress, which a cancelled keydown suppresses, and on Space keyup unless that Space keydown was
// cancelled), so emulate it here. It only clicks when the key reaches the summary uncancelled, so
// a component handler that swallowed Enter or Space would still fail these tests.
function emulateSummaryKeyboard() {
  const isSummary = (target: EventTarget | null): target is HTMLElement =>
    target instanceof HTMLElement && target.localName === "summary";
  let spaceCancelled = false;
  const onKeyDown = (event: KeyboardEvent) => {
    if (isSummary(event.target) && event.key === " ") spaceCancelled = event.defaultPrevented;
  };
  const onKeyPress = (event: KeyboardEvent) => {
    if (isSummary(event.target) && event.key === "Enter" && !event.defaultPrevented) event.target.click();
  };
  const onKeyUp = (event: KeyboardEvent) => {
    if (isSummary(event.target) && event.key === " " && !event.defaultPrevented && !spaceCancelled)
      event.target.click();
  };
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("keypress", onKeyPress);
  document.addEventListener("keyup", onKeyUp);
  return () => {
    document.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("keypress", onKeyPress);
    document.removeEventListener("keyup", onKeyUp);
  };
}

describe("Disclosure", () => {
  it("renders a closed details element with the summary as its toggle", () => {
    const { container } = render(<Disclosure summary="How to read this">Aspects are angles.</Disclosure>);
    const element = details(container);
    expect(element).not.toHaveAttribute("open");
    expect(screen.getByRole("group")).toBe(element);
    const summary = screen.getByText("How to read this").closest("summary");
    expect(summary?.parentElement).toBe(element);
    expect(summary).toHaveClass("focus-ring");
  });

  it("opens and closes natively when the summary is clicked, without React handlers", async () => {
    const { container } = render(<Disclosure summary="Terms">Orb: distance from exact.</Disclosure>);
    const element = details(container);
    await userEvent.click(screen.getByText("Terms"));
    expect(element.open).toBe(true);
    await userEvent.click(screen.getByText("Terms"));
    expect(element.open).toBe(false);
  });

  describe("with the keyboard", () => {
    let restore: () => void;
    beforeEach(() => {
      restore = emulateSummaryKeyboard();
    });
    afterEach(() => restore());

    it("is reached with Tab and toggles with Enter", async () => {
      const user = userEvent.setup();
      const { container } = render(
        <>
          <button type="button">Before</button>
          <Disclosure summary="Terms">Orb: distance from exact.</Disclosure>
        </>
      );
      const element = details(container);
      await user.tab();
      await user.tab();
      expect(screen.getByText("Terms").closest("summary")).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(element.open).toBe(true);
      await user.keyboard("{Enter}");
      expect(element.open).toBe(false);
    });

    it("toggles with Space", async () => {
      const user = userEvent.setup();
      const { container } = render(
        <Disclosure variant="card" summary="How to read this" defaultOpen>
          Body
        </Disclosure>
      );
      const element = details(container);
      await user.tab();
      await user.keyboard(" ");
      expect(element.open).toBe(false);
      await user.keyboard(" ");
      expect(element.open).toBe(true);
    });

    it("keeps focus on the summary after toggling, so Tab moves into the content", async () => {
      const user = userEvent.setup();
      const { container } = render(
        <Disclosure summary="Terms">
          <a href="/glossary">Glossary</a>
        </Disclosure>
      );
      await user.tab();
      await user.keyboard("{Enter}");
      expect(details(container).open).toBe(true);
      expect(screen.getByText("Terms").closest("summary")).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("link", { name: "Glossary" })).toHaveFocus();
    });
  });

  it("maps defaultOpen to the open attribute", () => {
    const { container } = render(
      <Disclosure summary="Terms" defaultOpen>
        Body
      </Disclosure>
    );
    expect(details(container)).toHaveAttribute("open");
  });

  it("passes name through for exclusive accordions", () => {
    const { container } = render(
      <>
        <Disclosure summary="One" name="glossary">
          1
        </Disclosure>
        <Disclosure summary="Two" name="glossary">
          2
        </Disclosure>
      </>
    );
    for (const element of container.querySelectorAll("details")) {
      expect(element).toHaveAttribute("name", "glossary");
    }
  });

  it("hides the chevron from assistive tech and only animates it when motion is allowed", () => {
    const { container } = render(<Disclosure summary="Terms">Body</Disclosure>);
    const chevron = container.querySelector("summary svg");
    expect(chevron).toHaveAttribute("aria-hidden", "true");
    expect(chevron).toHaveClass("[details[open]>summary>&]:rotate-180", "motion-safe:transition-transform");
    expect(chevron).not.toHaveClass("transition-transform");
  });

  it("makes inline a text toggle in the accent, as wide as its text, and card a full-width row", () => {
    render(
      <>
        <Disclosure summary="What this means">Body</Disclosure>
        <Disclosure variant="card" summary="Go deeper">
          Body
        </Disclosure>
      </>
    );
    const inline = screen.getByText("What this means").closest("summary");
    expect(inline).toHaveClass("inline-flex", "text-accent", "min-h-11", "min-w-11");
    expect(inline).not.toHaveClass("flex", "justify-between");
    const card = screen.getByText("Go deeper").closest("summary");
    expect(card).toHaveClass("flex", "justify-between", "min-h-11");
    expect(card).not.toHaveClass("inline-flex", "text-accent");
  });

  it("applies the card variant and forwards refs", () => {
    const ref = createRef<HTMLDetailsElement>();
    render(
      <Disclosure ref={ref} variant="card" summary="How to read this" className="mb-6">
        Body
      </Disclosure>
    );
    expect(ref.current).toBeInstanceOf(HTMLDetailsElement);
    expect(ref.current).toHaveClass("rounded-xl", "border-accent/10", "mb-6");
  });

  it("renders on the server as plain markup", () => {
    const html = renderToStaticMarkup(
      <Disclosure summary="Terms" defaultOpen name="glossary">
        Body
      </Disclosure>
    );
    expect(html).toMatch(/^<details name="glossary" open="" class="[^"]*">\s*<summary/);
    expect(html).toContain("Body");
  });

  it("renders no event handlers, so it works without JavaScript", () => {
    // Walk the element tree Disclosure returns: a function prop anywhere would need client JS
    // (and would fail to serialise from a Server Component).
    const renderDisclosure = (
      Disclosure as unknown as {
        render: (props: object, ref: null) => ReactElement;
      }
    ).render;
    const functionProps: string[] = [];
    const walk = (node: ReactNode) => {
      if (Array.isArray(node)) return node.forEach(walk);
      if (!isValidElement(node)) return;
      const props = node.props as Record<string, unknown>;
      for (const [key, value] of Object.entries(props)) if (typeof value === "function") functionProps.push(key);
      walk(props.children as ReactNode);
    };
    walk(renderDisclosure({ summary: "Terms", children: "Body" }, null));
    expect(functionProps).toEqual([]);
  });

  it("scopes the open state to its own details, so nested disclosures don't flip each other", () => {
    const { container } = render(
      <Disclosure summary="Outer" defaultOpen>
        <Disclosure summary="Inner">Body</Disclosure>
      </Disclosure>
    );
    const [outer, inner] = Array.from(container.querySelectorAll("details"));
    expect(outer).not.toHaveClass("group");
    expect(inner).not.toHaveClass("group");
    // The rotation only matches `details[open] > summary > svg`, i.e. the chevron's own details.
    const innerChevron = inner!.querySelector("summary > svg")!;
    expect(innerChevron.matches("details[open] > summary > svg")).toBe(false);
    const outerChevron = outer!.querySelector(":scope > summary > svg")!;
    expect(outerChevron.matches("details[open] > summary > svg")).toBe(true);
  });

  it("lets className replace the conflicting base classes", () => {
    render(
      <Disclosure summary="How to read" variant="card" className="text-base">
        Body
      </Disclosure>
    );
    const group = screen.getByRole("group");
    expect(group).toHaveClass("text-base");
    expect(group).not.toHaveClass("text-sm");
  });

  it("puts the card padding on the summary, so the whole row toggles it", async () => {
    const { container } = render(
      <Disclosure variant="card" summary="How to read this">
        Body
      </Disclosure>
    );
    const element = details(container);
    const summary = screen.getByText("How to read this").closest("summary")!;
    expect(element).not.toHaveClass("px-5");
    expect(element).not.toHaveClass("py-4");
    expect(summary).toHaveClass("min-h-11", "px-5", "py-4");
    expect(screen.getByText("Body")).toHaveClass("px-5", "pb-4");
    // jsdom has no layout: the clickable area itself was checked with Playwright in Storybook.
    await userEvent.click(summary);
    expect(element.open).toBe(true);
  });

  it("gives the inline summary a 44px touch target without card padding", () => {
    render(<Disclosure summary="Terms">Body</Disclosure>);
    const summary = screen.getByText("Terms").closest("summary");
    expect(summary).toHaveClass("min-h-11");
    expect(summary).not.toHaveClass("px-5");
  });
});
