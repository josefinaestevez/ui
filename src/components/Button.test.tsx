import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { Button } from "./Button.js";
import { buttonVariants } from "./buttonVariants.js";

describe("Button", () => {
  it("renders a primary medium button by default", () => {
    render(<Button>Begin</Button>);
    const button = screen.getByRole("button", { name: "Begin" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass("bg-arcana-accent", "px-6", "py-3", "rounded-md");
    expect(button).not.toHaveClass("rounded-full");
  });

  it("renders a pill with shape=\"pill\" without changing the size padding", () => {
    render(
      <Button shape="pill" variant="ghost">
        Try again
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Try again" });
    expect(button).toHaveClass("rounded-full", "px-6", "py-3");
    expect(button).not.toHaveClass("rounded-md");
  });

  it("exposes the shape on buttonVariants for links styled as buttons", () => {
    const classes = buttonVariants({ shape: "pill", size: "lg" }).split(" ");
    expect(classes).toContain("rounded-full");
    expect(classes).not.toContain("rounded-md");
    expect(buttonVariants().split(" ")).toContain("rounded-md");
  });

  it("applies variant and size classes", () => {
    render(
      <Button variant="danger" size="sm">
        Delete
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Delete" });
    expect(button).toHaveClass("text-arcana-danger", "px-4", "py-2");
    expect(button).not.toHaveClass("px-6");
  });

  it("forwards refs", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Ref</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it("does not fire onClick when disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Disabled
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Disabled" });
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("stays focusable and busy while loading, but blocks clicks", async () => {
    const onClick = vi.fn();
    render(
      <Button isLoading onClick={onClick}>
        Saving
      </Button>,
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

  it("does not submit its form while loading", async () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" isLoading>
          Send
        </Button>
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("keeps the loading state when the caller passes aria-disabled={false}", () => {
    render(
      <Button isLoading aria-disabled={false}>
        Saving
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Saving" })).toHaveAttribute("aria-disabled", "true");
  });

  it("uses the shared focus ring", () => {
    render(<Button>Focus</Button>);
    expect(screen.getByRole("button", { name: "Focus" })).toHaveClass("focus-ring");
  });

  it("stays focusable with aria-disabled but ignores clicks and keyboard activation", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button aria-disabled onClick={onClick}>
        Unavailable
      </Button>,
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
      </form>,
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
      </Button>,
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
    const classes = buttonVariants({ size: "sm", className: "px-6 text-arcana-parchment" }).split(" ");
    expect(classes).toEqual(expect.arrayContaining(["px-6", "py-2", "text-xs", "text-arcana-parchment"]));
    expect(classes).not.toContain("px-4");
    expect(classes).not.toContain("text-arcana-ink");
  });
});
