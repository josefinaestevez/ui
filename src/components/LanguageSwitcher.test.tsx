import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LanguageSwitcher } from "./LanguageSwitcher.js";

const languages = [
  { code: "en", label: "EN", name: "English" },
  { code: "es", label: "ES", name: "Español" },
] as const;

describe("LanguageSwitcher", () => {
  it("exposes a labelled group with the current language pressed", () => {
    render(<LanguageSwitcher languages={languages} value="es" onChange={() => {}} label="Idioma" />);
    expect(screen.getByRole("group", { name: "Idioma" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ES Español" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "EN English" })).toHaveAttribute("aria-pressed", "false");
  });

  it("starts each accessible name with the visible text", () => {
    render(<LanguageSwitcher languages={languages} value="en" onChange={() => {}} />);
    for (const button of screen.getAllByRole("button")) {
      expect(button).not.toHaveAttribute("aria-label");
    }
    expect(screen.getByRole("button", { name: /^EN\b/ })).toHaveTextContent("EN");
    expect(screen.getByRole("button", { name: /^ES\b/ })).toHaveTextContent("ES");
  });

  it("gives every button the shared focus ring", () => {
    render(<LanguageSwitcher languages={languages} value="en" onChange={() => {}} />);
    for (const button of screen.getAllByRole("button")) {
      expect(button).toHaveClass("focus-ring");
    }
  });

  it("does not repeat the name when it matches the visible text", () => {
    render(
      <LanguageSwitcher languages={[{ code: "en", label: "English", name: "English" }]} value="en" onChange={() => {}} />,
    );
    expect(screen.getByRole("button", { name: "English" })).toBeInTheDocument();
  });

  it("does not repeat the visible text when the name starts with it", () => {
    render(
      <LanguageSwitcher
        languages={[
          { code: "en-US", label: "English", name: "English (US)" },
          { code: "en-GB", label: "EN", name: "English (UK)" },
        ]}
        value="en-US"
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: "English (US)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "EN English (UK)" })).toBeInTheDocument();
  });

  it("calls onChange on click", async () => {
    const onChange = vi.fn();
    render(<LanguageSwitcher languages={languages} value="en" onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "ES Español" }));
    expect(onChange).toHaveBeenCalledWith("es");
  });

  it("is operable with the keyboard", async () => {
    const onChange = vi.fn();
    render(<LanguageSwitcher languages={languages} value="en" onChange={onChange} />);
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "EN English" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "ES Español" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("es");
  });

  it("lets className replace the conflicting base classes", () => {
    render(<LanguageSwitcher languages={languages} value="en" onChange={() => {}} className="gap-3" />);
    const group = screen.getByRole("group", { name: "Language" });
    expect(group).toHaveClass("flex", "gap-3");
    expect(group).not.toHaveClass("gap-1");
  });

  it("gives each language button a 44px touch target", () => {
    render(<LanguageSwitcher languages={languages} value="en" onChange={() => {}} />);
    for (const button of screen.getAllByRole("button")) {
      expect(button).toHaveClass("min-h-11", "min-w-11");
    }
  });
});
