import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderHook } from "@testing-library/react";
import { ToastProvider, useToast, type ToastOptions } from "./Toast.js";

function Trigger({ message = "Password changed.", options }: { message?: string; options?: ToastOptions }) {
  const { toast, dismiss } = useToast();
  return (
    <>
      <button type="button" onClick={() => toast(message, options)}>
        Show
      </button>
      <button type="button" onClick={dismiss}>
        Hide
      </button>
    </>
  );
}

function setup(ui = <Trigger />, duration?: number) {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) });
  render(
    <ToastProvider label="Notifications" dismissLabel="Dismiss" duration={duration}>
      {ui}
    </ToastProvider>
  );
  return user;
}

describe("Toast", () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => vi.useRealTimers());

  it("keeps an empty status region in a named area before any toast", () => {
    setup();
    expect(screen.getByRole("region", { name: "Notifications" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("announces the message and shows it with a close button", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Show" }));
    expect(screen.getByRole("status")).toHaveTextContent("Password changed.");
    expect(screen.getByRole("region")).toHaveTextContent("Password changed.");
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
  });

  it("goes after the provider's duration", async () => {
    const user = setup(<Trigger />, 3000);
    await user.click(screen.getByRole("button", { name: "Show" }));
    act(() => vi.advanceTimersByTime(2500));
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(500));
    expect(screen.queryByRole("button", { name: "Dismiss" })).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("takes a duration per toast, 5000 ms by default", async () => {
    const user = setup(<Trigger options={{ duration: 1000 }} />);
    await user.click(screen.getByRole("button", { name: "Show" }));
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByRole("button", { name: "Dismiss" })).not.toBeInTheDocument();
  });

  it("replaces the toast showing and restarts the time", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Show" }));
    act(() => vi.advanceTimersByTime(4000));
    await user.click(screen.getByRole("button", { name: "Show" }));
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.getAllByRole("button", { name: "Dismiss" })).toHaveLength(1);
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByRole("button", { name: "Dismiss" })).not.toBeInTheDocument();
  });

  it("stays while hovered and leaves after the full time once the pointer goes", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Show" }));
    const toast = screen.getByText("Password changed.", { selector: "p" });
    await user.hover(toast);
    act(() => vi.advanceTimersByTime(10000));
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
    await user.unhover(toast);
    act(() => vi.advanceTimersByTime(4500));
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(500));
    expect(screen.queryByRole("button", { name: "Dismiss" })).not.toBeInTheDocument();
  });

  it("stays while focus is inside, reached with Tab, and closes with Escape", async () => {
    const user = setup(<Trigger options={{ action: <a href="/journal">Open</a> }} />);
    await user.click(screen.getByRole("button", { name: "Show" }));
    await user.tab(); // Hide
    await user.tab();
    expect(screen.getByRole("link", { name: "Open" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Dismiss" })).toHaveFocus();
    act(() => vi.advanceTimersByTime(10000));
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: "Dismiss" })).not.toBeInTheDocument();
  });

  it("keeps the pause while focus moves inside and ends it when focus leaves", async () => {
    const user = setup(<Trigger options={{ action: <a href="/journal">Open</a> }} />);
    await user.click(screen.getByRole("button", { name: "Show" }));
    screen.getByRole("link", { name: "Open" }).focus();
    await user.tab();
    act(() => vi.advanceTimersByTime(10000));
    expect(screen.getByRole("button", { name: "Dismiss" })).toHaveFocus();
    await user.tab(); // leaves the toast
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.queryByRole("button", { name: "Dismiss" })).not.toBeInTheDocument();
  });

  it("announces the same message again as a new node", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Show" }));
    const first = screen.getByRole("status").firstChild;
    await user.click(screen.getByRole("button", { name: "Show" }));
    expect(screen.getByRole("status")).toHaveTextContent("Password changed.");
    expect(screen.getByRole("status").firstChild).not.toBe(first);
  });

  it("returns focus to where it was when a focused toast closes", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Show" }));
    await user.tab(); // Hide
    await user.tab();
    expect(screen.getByRole("button", { name: "Dismiss" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Hide" })).toHaveFocus();
  });

  it("starts the new toast's time when it replaces one that had focus", async () => {
    function Replacing() {
      const { toast } = useToast();
      return (
        <button type="button" onClick={() => toast("First", { action: <ReplaceButton /> })}>
          Show
        </button>
      );
    }
    function ReplaceButton() {
      const { toast } = useToast();
      return (
        <button type="button" onClick={() => toast("Second")}>
          Undo
        </button>
      );
    }
    const user = setup(<Replacing />);
    await user.click(screen.getByRole("button", { name: "Show" }));
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByRole("status")).toHaveTextContent("Second");
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.queryByRole("button", { name: "Dismiss" })).not.toBeInTheDocument();
  });

  it("doesn't pause for a touch, which sends no leave", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Show" }));
    await user.pointer({ keys: "[TouchA]", target: screen.getByText("Password changed.", { selector: "p" }) });
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.queryByRole("button", { name: "Dismiss" })).not.toBeInTheDocument();
  });

  it("closes from the close button and from dismiss()", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Show" }));
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText("Password changed.", { selector: "p" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show" }));
    await user.click(screen.getByRole("button", { name: "Hide" }));
    expect(screen.queryByText("Password changed.", { selector: "p" })).not.toBeInTheDocument();
  });

  it("merges className onto the fixed area", () => {
    render(
      <ToastProvider label="Notifications" dismissLabel="Dismiss" className="pb-20">
        <span />
      </ToastProvider>
    );
    expect(screen.getByRole("region")).toHaveClass("pb-20", "fixed");
  });

  it("throws outside a provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useToast())).toThrow(/ToastProvider/);
  });
});
