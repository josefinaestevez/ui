import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { LanguageSwitcher } from "./LanguageSwitcher.js";

const languages = [
  { code: "en", label: "EN", name: "English" },
  { code: "es", label: "ES", name: "Español" },
] as const;

function ControlledSwitcher({
  onChange,
  variant,
}: {
  onChange?: (code: string) => void;
  variant?: "buttons" | "compact";
}) {
  const [value, setValue] = useState("en");
  return (
    <LanguageSwitcher
      variant={variant}
      languages={languages}
      value={value}
      onChange={(code) => {
        onChange?.(code);
        setValue(code);
      }}
    />
  );
}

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

  it("moves the pressed state with Enter and Space, keeping focus on the chosen button", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledSwitcher onChange={onChange} />);
    const en = screen.getByRole("button", { name: "EN English" });
    const es = screen.getByRole("button", { name: "ES Español" });
    await user.tab();
    await user.tab();
    expect(es).toHaveFocus();
    expect(es).toHaveClass("focus-ring");
    await user.keyboard(" ");
    expect(es).toHaveAttribute("aria-pressed", "true");
    expect(en).toHaveAttribute("aria-pressed", "false");
    expect(es).toHaveFocus();
    await user.keyboard("{Shift>}{Tab}{/Shift}");
    expect(en).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(en).toHaveAttribute("aria-pressed", "true");
    expect(es).toHaveAttribute("aria-pressed", "false");
    expect(onChange.mock.calls).toEqual([["es"], ["en"]]);
  });

  it("leaves the pressed state to the parent (controlled)", async () => {
    render(<LanguageSwitcher languages={languages} value="en" onChange={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "ES Español" }));
    expect(screen.getByRole("button", { name: "EN English" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "ES Español" })).toHaveAttribute("aria-pressed", "false");
  });

  it("follows a new value from the parent", () => {
    const { rerender } = render(<LanguageSwitcher languages={languages} value="en" onChange={() => {}} />);
    rerender(<LanguageSwitcher languages={languages} value="es" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "ES Español" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "EN English" })).toHaveAttribute("aria-pressed", "false");
  });

  it("uses the default group label and marks each button with its language", () => {
    render(<LanguageSwitcher languages={languages} value="en" onChange={() => {}} />);
    const group = screen.getByRole("group", { name: "Language" });
    expect(screen.getByRole("button", { name: "EN English" })).toHaveAttribute("lang", "en");
    expect(screen.getByRole("button", { name: "ES Español" })).toHaveAttribute("lang", "es");
    expect(
      within(group)
        .getAllByRole("button")
        .map((button) => button.textContent)
    ).toEqual(["EN English", "ES Español"]);
    // The visual separator between the buttons is hidden from assistive tech.
    const separators = group.querySelectorAll(":scope > span");
    expect(separators).toHaveLength(1);
    expect(separators[0]).toHaveAttribute("aria-hidden", "true");
  });

  it("only drops the visible text from the name at a word boundary", () => {
    render(<LanguageSwitcher languages={[{ code: "en", label: "EN", name: "Enya" }]} value="en" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "EN Enya" })).toBeInTheDocument();
  });

  it("does not repeat the name when it matches the visible text", () => {
    render(
      <LanguageSwitcher
        languages={[{ code: "en", label: "English", name: "English" }]}
        value="en"
        onChange={() => {}}
      />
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
      />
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

  it("lets className replace the conflicting base classes", () => {
    render(<LanguageSwitcher languages={languages} value="en" onChange={() => {}} className="gap-3" />);
    const group = screen.getByRole("group", { name: "Language" });
    expect(group).toHaveClass("flex", "gap-3");
    expect(group).not.toHaveClass("gap-2");
  });

  it("gives each language button a 44px touch target", () => {
    render(<LanguageSwitcher languages={languages} value="en" onChange={() => {}} />);
    for (const button of screen.getAllByRole("button")) {
      expect(button).toHaveClass("min-h-11", "min-w-11");
    }
  });

  describe("compact", () => {
    it("is a select named by the label, showing the current language's code beside a globe", () => {
      render(
        <LanguageSwitcher variant="compact" languages={languages} value="es" onChange={() => {}} label="Idioma" />
      );
      const select = screen.getByRole("combobox", { name: "Idioma" });
      expect(select).toHaveValue("es");
      expect(within(select).getByRole("option", { name: "Español" })).toHaveAttribute("lang", "es");
      expect(
        within(select)
          .getAllByRole("option")
          .map((option) => option.textContent)
      ).toEqual(["English", "Español"]);
      // The code is shown, not read: the select already says which language is chosen.
      const code = screen.getByText("ES");
      expect(code).toHaveAttribute("aria-hidden");
    });

    it("calls onChange with the chosen language, by keyboard too", async () => {
      const onChange = vi.fn();
      render(<ControlledSwitcher onChange={onChange} variant="compact" />);
      const select = screen.getByRole("combobox", { name: "Language" });
      await userEvent.tab();
      expect(select).toHaveFocus();
      await userEvent.selectOptions(select, "es");
      expect(onChange).toHaveBeenCalledWith("es");
      expect(select).toHaveValue("es");
    });

    it("keeps a 44px touch target and merges className", () => {
      const { container } = render(
        <LanguageSwitcher variant="compact" languages={languages} value="en" onChange={() => {}} className="ml-2" />
      );
      const wrapper = container.firstElementChild!;
      expect(wrapper).toHaveClass("min-h-11", "min-w-11", "ml-2");
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("keeps the select at 16px so iOS doesn't zoom, and themes the list a desktop browser draws", () => {
      render(<LanguageSwitcher variant="compact" languages={languages} value="en" onChange={() => {}} />);
      expect(screen.getByRole("combobox")).toHaveClass("text-base", "bg-surface", "text-text");
    });
  });
});
