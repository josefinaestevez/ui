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
    expect(screen.getByRole("button", { name: "Español" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "English" })).toHaveAttribute("aria-pressed", "false");
  });

  it("calls onChange on click", async () => {
    const onChange = vi.fn();
    render(<LanguageSwitcher languages={languages} value="en" onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Español" }));
    expect(onChange).toHaveBeenCalledWith("es");
  });

  it("is operable with the keyboard", async () => {
    const onChange = vi.fn();
    render(<LanguageSwitcher languages={languages} value="en" onChange={onChange} />);
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "English" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Español" })).toHaveFocus();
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
