import { render, screen } from "@testing-library/react";
import { Divider } from "./Divider.js";

describe("Divider", () => {
  it("is a separator without a label", () => {
    render(<Divider />);
    expect(screen.getByRole("separator")).toBeInTheDocument();
  });

  it("reads its label as text, not as a separator", () => {
    render(<Divider>or</Divider>);
    expect(screen.getByText("or")).toBeInTheDocument();
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
  });

  it.each([null, false, ""])("treats %j as no label", (label) => {
    render(<Divider>{label}</Divider>);
    expect(screen.getByRole("separator")).toBeInTheDocument();
  });

  it("merges className last and passes other props", () => {
    render(
      <Divider className="my-6" data-testid="rule">
        or
      </Divider>
    );
    expect(screen.getByTestId("rule")).toHaveClass("my-6");
  });
});
