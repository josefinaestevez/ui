import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToStaticMarkup } from "react-dom/server";
import { Alert } from "./Alert.js";
import { Button } from "./Button.js";

describe("Alert", () => {
  it("puts a danger message in an alert region, without the action or close button", () => {
    render(
      <Alert action={<Button size="sm">Retry</Button>} onDismiss={() => {}} dismissLabel="Dismiss">
        Your readings didn&apos;t load.
      </Alert>
    );
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Your readings didn't load.");
    expect(alert).toHaveClass("text-arcana-danger");
    expect(alert).not.toContainElement(screen.getByRole("button", { name: "Retry" }));
    expect(alert).not.toContainElement(screen.getByRole("button", { name: "Dismiss" }));
  });

  it('uses a status region for tone="info"', () => {
    render(<Alert tone="info">Check your email for the link.</Alert>);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Check your email for the link.");
  });

  it("draws a tinted box by default and text only with appearance inline", () => {
    const { container, rerender } = render(<Alert>Error</Alert>);
    expect(container.firstChild).toHaveClass("border", "border-arcana-danger/40", "bg-arcana-danger/5");
    rerender(<Alert appearance="inline">Error</Alert>);
    expect(container.firstChild).not.toHaveClass("border", "bg-arcana-danger/5");
    expect(screen.getByRole("alert")).toHaveClass("text-arcana-danger");
  });

  it("calls onDismiss from a named close button reached with Tab after the action", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    const onRetry = vi.fn();
    render(
      <Alert
        action={
          <Button size="sm" onClick={onRetry}>
            Retry
          </Button>
        }
        onDismiss={onDismiss}
        dismissLabel="Cerrar"
      >
        Error
      </Alert>
    );
    await user.tab();
    expect(screen.getByRole("button", { name: "Retry" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onRetry).toHaveBeenCalledOnce();
    await user.tab();
    const close = screen.getByRole("button", { name: "Cerrar" });
    expect(close).toHaveFocus();
    expect(close).toHaveClass("size-11", "focus-ring");
    await user.keyboard(" ");
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("has no close button without onDismiss, and passes props and className to the wrapper", () => {
    const { container } = render(
      <Alert id="sign-in-error" className="mb-8">
        Error
      </Alert>
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(container.firstChild).toHaveAttribute("id", "sign-in-error");
    expect(container.firstChild).toHaveClass("mb-8");
  });

  it("renders on the server without client code", () => {
    const html = renderToStaticMarkup(<Alert tone="info">Saved</Alert>);
    expect(html).toContain('role="status"');
  });
});
