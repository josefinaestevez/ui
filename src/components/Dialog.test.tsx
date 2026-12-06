import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity, StrictMode, useState } from "react";
import { Dialog, type DialogProps } from "./Dialog.js";

/*
 * jsdom has no showModal()/close(). This stand-in does the parts our component relies on, the
 * way browsers do: `open` toggles, showModal() focuses the first focusable element, Escape
 * fires a cancelable `cancel` and closes unless it's prevented, and close() fires `close`.
 * It does NOT restore focus on close (browsers do), so the tests check the component's own
 * restore. Top-layer inertness, the backdrop, the scroll lock and the animation need a real
 * browser (Storybook).
 */
const FOCUSABLE =
  "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])";
const escapeListeners = new WeakMap<
  HTMLDialogElement,
  (event: KeyboardEvent) => void
>();

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal(
    this: HTMLDialogElement
  ) {
    if (this.open) return;
    this.setAttribute("open", "");
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const cancel = new Event("cancel", { cancelable: true });
      if (this.dispatchEvent(cancel)) this.close();
    };
    escapeListeners.set(this, onKeyDown);
    this.ownerDocument.addEventListener("keydown", onKeyDown);
    (this.querySelector<HTMLElement>(FOCUSABLE) ?? this).focus();
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    if (!this.open) return;
    this.removeAttribute("open");
    const onKeyDown = escapeListeners.get(this);
    if (onKeyDown) this.ownerDocument.removeEventListener("keydown", onKeyDown);
    // A closed dialog is display: none, so focus can't stay in it.
    if (this.contains(document.activeElement))
      (document.activeElement as HTMLElement).blur();
    this.dispatchEvent(new Event("close"));
  };
});

afterAll(() => {
  // @ts-expect-error removing the stand-ins installed above
  delete HTMLDialogElement.prototype.showModal;
  // @ts-expect-error removing the stand-ins installed above
  delete HTMLDialogElement.prototype.close;
});

type HarnessProps = Partial<DialogProps> & {
  initialOpen?: boolean;
  onChange?: (open: boolean) => void;
};

function Harness({
  initialOpen = false,
  onChange,
  children,
  ...props
}: HarnessProps) {
  const [open, setOpen] = useState(initialOpen);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Sign in
      </button>
      <Dialog
        title="Welcome back"
        description="Sign in to access your journal"
        {...props}
        open={open}
        onOpenChange={(next) => {
          onChange?.(next);
          setOpen(next);
        }}
      >
        {children ?? (
          <label>
            Email
            <input type="email" />
          </label>
        )}
      </Dialog>
    </>
  );
}

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Sign in" }));
  return screen.getByRole("dialog", { name: "Welcome back" });
}

describe("Dialog", () => {
  it("is closed and hidden from the accessibility tree until opened", () => {
    render(<Harness />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens as a modal, labelled by its title and described by its description", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const dialog = await openDialog(user);
    expect(dialog).toHaveAttribute("open");
    expect(dialog).toHaveAccessibleName("Welcome back");
    expect(dialog).toHaveAccessibleDescription(
      "Sign in to access your journal"
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Welcome back" })
    ).toBeInTheDocument();
  });

  it("has no aria-describedby without a description", async () => {
    const user = userEvent.setup();
    render(<Harness description={undefined} />);
    expect(await openDialog(user)).not.toHaveAttribute("aria-describedby");
  });

  it("moves focus into the content first, with the close button last in tab order", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await openDialog(user);
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const dialog = await openDialog(user);
    await user.keyboard("{Escape}");
    expect(onChange).toHaveBeenCalledWith(false);
    expect(dialog).not.toHaveAttribute("open");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign in" })).toHaveFocus();
  });

  it("stays open on Escape when the parent keeps open true", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Dialog open title="Saving" onOpenChange={onOpenChange}>
        <button type="button">Save</button>
      </Dialog>
    );
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("dialog", { name: "Saving" })).toHaveAttribute(
      "open"
    );
  });

  it("closes from the close button, which has an accessible name", async () => {
    const user = userEvent.setup();
    render(<Harness closeLabel="Cerrar" />);
    const dialog = await openDialog(user);
    await user.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(dialog).not.toHaveAttribute("open");
    expect(screen.getByRole("button", { name: "Sign in" })).toHaveFocus();
  });

  it("can hide the close button", async () => {
    const user = userEvent.setup();
    render(<Harness showCloseButton={false} />);
    await openDialog(user);
    expect(
      screen.queryByRole("button", { name: "Close" })
    ).not.toBeInTheDocument();
  });

  it("closes when a form with method=dialog is submitted", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Harness onChange={onChange}>
        <form
          method="dialog"
          onSubmit={(event) => {
            // jsdom doesn't implement method="dialog"; do what the browser does.
            event.preventDefault();
            event.currentTarget.closest("dialog")?.close();
          }}
        >
          <button type="submit">Done</button>
        </form>
      </Harness>
    );
    const dialog = await openDialog(user);
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(onChange).toHaveBeenCalledWith(false);
    expect(dialog).not.toHaveAttribute("open");
  });

  it("reopens if the browser closes it but the parent keeps it open", () => {
    const onOpenChange = vi.fn();
    render(<Dialog open title="Saving" onOpenChange={onOpenChange} />);
    const dialog = screen.getByRole("dialog", {
      name: "Saving",
    }) as HTMLDialogElement;
    act(() => dialog.close());
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(dialog).toHaveAttribute("open");
  });

  it("puts focus back where it was when it reopens that way", async () => {
    const user = userEvent.setup();
    render(
      <Dialog open title="Saving" onOpenChange={() => {}}>
        <input aria-label="Name" />
        <input aria-label="Notes" />
      </Dialog>
    );
    const dialog = screen.getByRole("dialog", {
      name: "Saving",
    }) as HTMLDialogElement;
    await user.click(screen.getByRole("textbox", { name: "Notes" }));
    act(() => dialog.close());
    expect(dialog).toHaveAttribute("open");
    expect(screen.getByRole("textbox", { name: "Notes" })).toHaveFocus();
  });

  describe("backdrop clicks", () => {
    // jsdom has no layout: give the dialog a box at (100, 100)–(300, 300).
    function placeDialog(dialog: HTMLElement) {
      dialog.getBoundingClientRect = () =>
        DOMRect.fromRect({ x: 100, y: 100, width: 200, height: 200 });
    }

    async function clickAt(
      user: ReturnType<typeof userEvent.setup>,
      target: Element,
      x: number,
      y: number
    ) {
      await user.pointer({
        keys: "[MouseLeft]",
        target,
        coords: { clientX: x, clientY: y },
      });
    }

    it("close the dialog when outside the panel", async () => {
      const user = userEvent.setup();
      render(<Harness />);
      const dialog = await openDialog(user);
      placeDialog(dialog);
      await clickAt(user, dialog, 20, 20);
      expect(dialog).not.toHaveAttribute("open");
      expect(screen.getByRole("button", { name: "Sign in" })).toHaveFocus();
    });

    it("don't close it inside the panel (padding)", async () => {
      const user = userEvent.setup();
      render(<Harness />);
      const dialog = await openDialog(user);
      placeDialog(dialog);
      await clickAt(user, dialog, 150, 150);
      expect(dialog).toHaveAttribute("open");
    });

    it("don't close it when the press started inside the panel", async () => {
      const user = userEvent.setup();
      render(<Harness />);
      const dialog = await openDialog(user);
      placeDialog(dialog);
      await user.pointer([
        {
          keys: "[MouseLeft>]",
          target: dialog,
          coords: { clientX: 150, clientY: 150 },
        },
        {
          keys: "[/MouseLeft]",
          target: dialog,
          coords: { clientX: 20, clientY: 20 },
        },
      ]);
      expect(dialog).toHaveAttribute("open");
    });

    it("are ignored with closeOnBackdropClick={false}", async () => {
      const user = userEvent.setup();
      render(<Harness closeOnBackdropClick={false} />);
      const dialog = await openDialog(user);
      placeDialog(dialog);
      await clickAt(user, dialog, 20, 20);
      expect(dialog).toHaveAttribute("open");
    });
  });

  it("returns focus to the trigger when rendered only while open and then unmounted", async () => {
    const user = userEvent.setup();
    function Conditional() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Sign in
          </button>
          {open && (
            <Dialog open title="Welcome back" onOpenChange={setOpen}>
              <button type="button">Continue with Google</button>
            </Dialog>
          )}
        </>
      );
    }
    render(<Conditional />);
    await openDialog(user);
    expect(
      screen.getByRole("button", { name: "Continue with Google" })
    ).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign in" })).toHaveFocus();
  });

  it("stays open under Strict Mode's double effects", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <StrictMode>
        <Harness onChange={onChange} />
      </StrictMode>
    );
    const dialog = await openDialog(user);
    expect(dialog).toHaveAttribute("open");
    expect(onChange).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Sign in" })).toHaveFocus();
  });

  it("opens on mount under Strict Mode when rendered only while open", () => {
    const onOpenChange = vi.fn();
    render(
      <StrictMode>
        <Dialog open title="Hi" onOpenChange={onOpenChange} />
      </StrictMode>
    );
    expect(screen.getByRole("dialog", { name: "Hi" })).toHaveAttribute("open");
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("ignores cancel and close events from elements inside it", () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog open title="Upload" onOpenChange={onOpenChange}>
        <input type="file" aria-label="Avatar" />
      </Dialog>
    );
    const input = screen.getByLabelText("Avatar");
    // A file input fires a bubbling `cancel` when its picker is dismissed; a nested dialog's
    // events reach this one's handlers through React.
    act(() => {
      input.dispatchEvent(
        new Event("cancel", { bubbles: true, cancelable: true })
      );
      input.dispatchEvent(new Event("close", { bubbles: true }));
    });
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: "Upload" })).toHaveAttribute(
      "open"
    );
  });

  it("reports a cancel it can't prevent once, from the close that follows", () => {
    const onOpenChange = vi.fn();
    render(<Dialog open title="Saving" onOpenChange={onOpenChange} />);
    const dialog = screen.getByRole("dialog", {
      name: "Saving",
    }) as HTMLDialogElement;
    act(() => {
      // What Chrome does after repeated Escapes: a cancel that can't be prevented, then close.
      dialog.dispatchEvent(new Event("cancel", { cancelable: false }));
      dialog.close();
    });
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("doesn't render a description or content for empty values, but does for 0", async () => {
    render(
      <Dialog open title="Count" description={0} onOpenChange={() => {}}>
        {[false, null]}
      </Dialog>
    );
    const dialog = screen.getByRole("dialog", { name: "Count" });
    expect(dialog).toHaveAccessibleDescription("0");
    expect(dialog.querySelectorAll("div")).toHaveLength(0);
  });

  it("closes without telling the parent while hidden by <Activity>, and reopens when shown", () => {
    const onOpenChange = vi.fn();
    function Page({ mode }: { mode: "visible" | "hidden" }) {
      return (
        <Activity mode={mode}>
          <Dialog open title="Welcome back" onOpenChange={onOpenChange} />
        </Activity>
      );
    }
    const { rerender } = render(<Page mode="visible" />);
    const dialog = screen.getByRole("dialog", { name: "Welcome back" });
    expect(dialog).toHaveAttribute("open");
    rerender(<Page mode="hidden" />);
    expect(dialog).not.toHaveAttribute("open");
    rerender(<Page mode="visible" />);
    expect(dialog).toHaveAttribute("open");
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("ignores the late close event of its own close() when reopened before it arrives", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const dialog = (await openDialog(user)) as HTMLDialogElement;
    // Browsers fire `close` in a later task; hold it back to reopen first.
    let fireClose = () => {};
    dialog.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
      fireClose = () => void this.dispatchEvent(new Event("close"));
    };
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(dialog).not.toHaveAttribute("open");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(dialog).toHaveAttribute("open");
    onChange.mockClear();
    act(() => fireClose());
    expect(onChange).not.toHaveBeenCalled();
    expect(dialog).toHaveAttribute("open");
  });

  it("keeps a caller's aria-describedby, after the description", () => {
    render(
      <>
        <p id="warn">This can't be undone</p>
        <Dialog
          open
          title="Delete?"
          description="Your journal entry"
          aria-describedby="warn"
          onOpenChange={() => {}}
        />
      </>
    );
    expect(
      screen.getByRole("dialog", { name: "Delete?" })
    ).toHaveAccessibleDescription("Your journal entry This can't be undone");
  });

  it("lets onClick veto a backdrop close with preventDefault", async () => {
    const user = userEvent.setup();
    render(<Harness onClick={(event) => event.preventDefault()} />);
    const dialog = await openDialog(user);
    dialog.getBoundingClientRect = () =>
      DOMRect.fromRect({ x: 100, y: 100, width: 200, height: 200 });
    await user.pointer({
      keys: "[MouseLeft]",
      target: dialog,
      coords: { clientX: 20, clientY: 20 },
    });
    expect(dialog).toHaveAttribute("open");
  });

  it("forwards its ref, passes other props and merges className last", () => {
    const ref = { current: null as HTMLDialogElement | null };
    render(
      <Dialog
        ref={ref}
        open
        title="Hi"
        onOpenChange={() => {}}
        className="max-w-lg p-4"
        data-testid="d"
      />
    );
    const dialog = screen.getByRole("dialog", { name: "Hi" });
    expect(ref.current).toBe(dialog);
    expect(dialog).toHaveAttribute("data-testid", "d");
    expect(dialog).toHaveClass("max-w-lg", "p-4");
    expect(dialog).not.toHaveClass("max-w-md", "p-6");
  });
});
