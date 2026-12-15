import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { Button } from "./Button.js";
import { buttonVariants } from "./buttonVariants.js";

describe("Button", () => {
  it("renders a primary medium button by default, with the theme's button corners", () => {
    render(<Button>Begin</Button>);
    const button = screen.getByRole("button", { name: "Begin" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass("bg-accent", "px-6", "py-3", "rounded-button");
    expect(button).not.toHaveClass("rounded-full", "rounded-md");
  });

  it('replaces the theme\'s corners with shape="rounded"', () => {
    render(<Button shape="rounded">Begin</Button>);
    const button = screen.getByRole("button", { name: "Begin" });
    expect(button).toHaveClass("rounded-md");
    expect(button).not.toHaveClass("rounded-button");
  });

  it('renders a pill with shape="pill" without changing the size padding', () => {
    render(
      <Button shape="pill" variant="ghost">
        Try again
      </Button>
    );
    const button = screen.getByRole("button", { name: "Try again" });
    expect(button).toHaveClass("rounded-full", "px-6", "py-3");
    expect(button).not.toHaveClass("rounded-md", "rounded-button");
  });

  it("exposes the shape on buttonVariants for links styled as buttons", () => {
    const classes = buttonVariants({ shape: "pill", size: "lg" }).split(" ");
    expect(classes).toContain("rounded-full");
    expect(classes).not.toContain("rounded-button");
    expect(buttonVariants().split(" ")).toContain("rounded-button");
  });

  it("applies variant and size classes", () => {
    render(
      <Button variant="danger" size="sm">
        Delete
      </Button>
    );
    const button = screen.getByRole("button", { name: "Delete" });
    expect(button).toHaveClass("text-danger", "px-4", "py-2");
    expect(button).not.toHaveClass("px-6");
  });

  it("forwards refs", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Ref</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it("is skipped by Tab and ignores clicks when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <>
        <Button>Before</Button>
        <Button disabled onClick={onClick}>
          Disabled
        </Button>
        <Button>After</Button>
      </>
    );
    const button = screen.getByRole("button", { name: "Disabled" });
    expect(button).toBeDisabled();
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("does not submit its form when disabled, by click or Enter in a field", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <label>
          Email
          <input type="email" />
        </label>
        <Button type="submit" disabled>
          Send
        </Button>
      </form>
    );
    await user.type(screen.getByRole("textbox", { name: "Email" }), "a@b.co{Enter}");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("stays focusable and busy while loading, but blocks clicks", async () => {
    const onClick = vi.fn();
    render(
      <Button isLoading onClick={onClick}>
        Saving
      </Button>
    );
    const button = screen.getByRole("button", { name: "Saving" });
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveAttribute("aria-busy", "true");
    button.focus();
    expect(button).toHaveFocus();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("ignores Enter and Space while loading, but still runs the caller's key handlers", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <Button isLoading onClick={onClick} onKeyDown={onKeyDown}>
        Saving
      </Button>
    );
    await user.tab();
    expect(screen.getByRole("button", { name: "Saving" })).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).not.toHaveBeenCalled();
    expect(onKeyDown).toHaveBeenCalledTimes(2);
  });

  it("does not submit its form while loading, by click, keyboard or Enter in a field", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <label>
          Email
          <input type="email" />
        </label>
        <Button type="submit" isLoading>
          Send
        </Button>
      </form>
    );
    await user.type(screen.getByRole("textbox", { name: "Email" }), "a@b.co{Enter}");
    await user.tab();
    expect(screen.getByRole("button", { name: "Send" })).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("shows a hidden spinner while loading and works again once loading ends", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(
      <Button isLoading onClick={onClick}>
        Save
      </Button>
    );
    const button = screen.getByRole("button", { name: "Save" });
    // The spinner is decorative here: the button's name stays its text and aria-busy carries the state.
    expect(within(button).queryByRole("img")).not.toBeInTheDocument();
    expect(within(button).getByRole("img", { hidden: true })).toHaveAttribute("aria-hidden", "true");
    rerender(<Button onClick={onClick}>Save</Button>);
    expect(button).not.toHaveAttribute("aria-busy");
    expect(button).not.toHaveAttribute("aria-disabled");
    expect(within(button).queryByRole("img", { hidden: true })).not.toBeInTheDocument();
    await user.click(button);
    button.focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it("submits its form by keyboard when enabled", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit">Send</Button>
      </form>
    );
    await user.tab();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });

  it("keeps the loading state when the caller passes aria-disabled={false}", () => {
    render(
      <Button isLoading aria-disabled={false}>
        Saving
      </Button>
    );
    expect(screen.getByRole("button", { name: "Saving" })).toHaveAttribute("aria-disabled", "true");
  });

  it("is reached with Tab and shows the shared focus ring", async () => {
    render(<Button>Focus</Button>);
    await userEvent.tab();
    const button = screen.getByRole("button", { name: "Focus" });
    expect(button).toHaveFocus();
    expect(button).toHaveClass("focus-ring");
  });

  it("stays focusable with aria-disabled but ignores clicks and keyboard activation", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button aria-disabled onClick={onClick}>
        Unavailable
      </Button>
    );
    const button = screen.getByRole("button", { name: "Unavailable" });
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toHaveAttribute("aria-busy");
    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("does not submit its form with aria-disabled, by click, keyboard or Enter in a field", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <label>
          Email
          <input type="email" />
        </label>
        <Button type="submit" aria-disabled="true">
          Send
        </Button>
      </form>
    );
    await user.type(screen.getByRole("textbox", { name: "Email" }), "a@b.co{Enter}");
    await user.tab();
    expect(screen.getByRole("button", { name: "Send" })).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("fires onClick when aria-disabled is false", async () => {
    const onClick = vi.fn();
    render(
      <Button aria-disabled="false" onClick={onClick}>
        Go
      </Button>
    );
    const button = screen.getByRole("button", { name: "Go" });
    expect(button).not.toHaveAttribute("aria-disabled");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("lets className replace the conflicting base classes", () => {
    render(<Button className="px-4 rounded-full">Begin</Button>);
    const button = screen.getByRole("button", { name: "Begin" });
    expect(button).toHaveClass("px-4", "py-3", "rounded-full");
    expect(button).not.toHaveClass("px-6");
    expect(button).not.toHaveClass("rounded-md");
  });

  it("merges a className passed to buttonVariants", () => {
    const classes = buttonVariants({
      size: "sm",
      className: "px-6 text-text",
    }).split(" ");
    expect(classes).toEqual(expect.arrayContaining(["px-6", "py-2", "text-xs", "text-text"]));
    expect(classes).not.toContain("px-4");
    expect(classes).not.toContain("text-surface");
  });
  it.each(["sm", "md", "lg"] as const)("gives size %s a 44px touch target and a pointer cursor", (size) => {
    const classes = buttonVariants({ size }).split(" ");
    expect(classes).toEqual(expect.arrayContaining(["min-h-11", "cursor-pointer", "inline-flex", "items-center"]));
  });

  it('styles variant="link" as a text link without padding, keeping the touch target', async () => {
    const onClick = vi.fn();
    render(
      <Button variant="link" size="sm" onClick={onClick}>
        Show more
      </Button>
    );
    const button = screen.getByRole("button", { name: "Show more" });
    expect(button).toHaveClass(
      "p-0",
      "min-h-11",
      "min-w-11",
      "text-xs",
      "text-accent",
      "hover:underline",
      "focus-ring"
    );
    expect(button).not.toHaveClass("px-4", "py-2", "bg-accent", "border");
    await userEvent.tab();
    expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledOnce();
  });

  it.each([
    ["accent", "text-accent"],
    ["muted", "text-text-muted"],
    ["danger", "text-danger"],
  ] as const)('colours variant="link" with tone="%s"', (tone, colour) => {
    render(
      <Button variant="link" tone={tone}>
        Link
      </Button>
    );
    expect(screen.getByRole("button", { name: "Link" })).toHaveClass(colour);
  });

  it("ignores tone on the other variants", () => {
    expect(buttonVariants({ tone: "danger" })).toBe(buttonVariants());
    expect(buttonVariants({ variant: "ghost", tone: "muted" })).toBe(buttonVariants({ variant: "ghost" }));
  });

  it('lets className drop the touch target of variant="link" in running text', () => {
    const classes = buttonVariants({ variant: "link", className: "min-h-0 min-w-0 underline" }).split(" ");
    expect(classes).toEqual(expect.arrayContaining(["min-h-0", "min-w-0", "underline"]));
    expect(classes).not.toContain("min-h-11");
    expect(classes).not.toContain("min-w-11");
  });
});
