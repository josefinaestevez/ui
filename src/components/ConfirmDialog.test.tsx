import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { installDialogStandIn } from "../test/dialog.js";
import { ConfirmDialog, type ConfirmDialogProps } from "./ConfirmDialog.js";

installDialogStandIn();

const labels = {
  title: "Delete this reading?",
  body: "It will be removed from your journal.",
  confirmLabel: "Delete",
  cancelLabel: "Cancel",
};

function Harness(props: Partial<ConfirmDialogProps>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Delete reading
      </button>
      {open && <ConfirmDialog {...labels} onConfirm={() => {}} onCancel={() => setOpen(false)} {...props} />}
    </>
  );
}

describe("ConfirmDialog", () => {
  it("is a dialog named by the title and described by the body, with focus on Cancel", () => {
    render(<ConfirmDialog {...labels} onConfirm={() => {}} onCancel={() => {}} />);
    const dialog = screen.getByRole("dialog", { name: "Delete this reading?" });
    expect(dialog).toHaveAccessibleDescription("It will be removed from your journal.");
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
  });

  it("confirms with the confirm button, by keyboard, styled by tone", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const { rerender } = render(<ConfirmDialog {...labels} onConfirm={onConfirm} onCancel={() => {}} />);
    const confirm = screen.getByRole("button", { name: "Delete" });
    expect(confirm).toHaveClass("text-arcana-danger");
    await user.tab();
    expect(confirm).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onConfirm).toHaveBeenCalledTimes(2);
    rerender(<ConfirmDialog {...labels} tone="primary" onConfirm={onConfirm} onCancel={() => {}} />);
    expect(screen.getByRole("button", { name: "Delete" })).toHaveClass("bg-arcana-accent");
  });

  it("cancels with the Cancel button and with Escape, returning focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Delete reading" });
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    await user.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("ignores Cancel and Escape while busy, and shows the confirm button loading", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    render(<ConfirmDialog {...labels} busy onConfirm={onConfirm} onCancel={onCancel} />);
    const cancel = screen.getByRole("button", { name: "Cancel" });
    const confirm = screen.getByRole("button", { name: "Delete" });
    expect(confirm).toHaveAttribute("aria-busy", "true");
    expect(cancel).toHaveAttribute("aria-disabled", "true");
    expect(cancel).not.toBeDisabled();
    await user.click(cancel);
    await user.keyboard("{Escape}");
    await user.click(confirm);
    expect(onCancel).not.toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeVisible();
  });

  it("renders extra content above the buttons and follows open", () => {
    const { rerender } = render(
      <ConfirmDialog {...labels} onConfirm={() => {}} onCancel={() => {}}>
        <p>The delete failed. Try again.</p>
      </ConfirmDialog>
    );
    expect(screen.getByText("The delete failed. Try again.")).toBeInTheDocument();
    rerender(<ConfirmDialog {...labels} open={false} onConfirm={() => {}} onCancel={() => {}} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it("starts on Cancel even when children have a control, and reads a block body as the description", () => {
    render(
      <ConfirmDialog
        {...labels}
        body={
          <>
            <p>This removes:</p>
            <ul>
              <li>3 readings</li>
            </ul>
          </>
        }
        onConfirm={() => {}}
        onCancel={() => {}}
      >
        <a href="/help">Contact support</a>
      </ConfirmDialog>
    );
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    expect(screen.getByRole("dialog")).toHaveAccessibleDescription("This removes: 3 readings");
  });

  it("adds no wrapper or description for empty children and body", () => {
    render(
      <ConfirmDialog {...labels} body="" onConfirm={() => {}} onCancel={() => {}}>
        {null}
        {false}
      </ConfirmDialog>
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog).not.toHaveAttribute("aria-describedby");
    expect(screen.getByRole("button", { name: "Cancel" }).parentElement).not.toHaveClass("mt-6");
  });
});
