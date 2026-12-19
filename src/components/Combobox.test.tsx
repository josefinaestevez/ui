import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Combobox, type ComboboxOption } from "./Combobox.js";

const places: ComboboxOption[] = [
  { id: "paris", label: "Paris", description: "Île-de-France, France" },
  { id: "parma", label: "Parma", description: "Emilia-Romagna, Italy" },
  { id: "pars", label: "Parsons" },
];

/** A search that "finds" the places once three letters are typed, like an app would after fetching. */
function PlaceField({
  onSelect = () => {},
  onEnter,
  status,
  loading,
}: {
  onSelect?: (option: ComboboxOption) => void;
  onEnter?: () => void;
  status?: string;
  loading?: boolean;
}) {
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<string>();
  const options = text.length >= 3 && !picked ? places.map((place) => ({ ...place })) : [];
  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <label htmlFor="place">Birth place</label>
      <Combobox
        id="place"
        value={text}
        onValueChange={(value) => {
          setText(value);
          setPicked(undefined);
        }}
        options={options}
        onSelect={(option) => {
          setText(String(option.label));
          setPicked(option.id);
          onSelect(option);
        }}
        listLabel="Matching places"
        onEnter={onEnter}
        loading={loading}
        loadingLabel="Searching…"
        confirmed={Boolean(picked)}
        status={status}
      />
      <button type="submit">Next</button>
    </form>
  );
}

const field = () => screen.getByRole("combobox", { name: "Birth place" });

describe("Combobox", () => {
  it("opens new suggestions with the first highlighted, and picks with Enter", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<PlaceField onSelect={onSelect} />);
    expect(field()).toHaveAttribute("aria-expanded", "false");
    await user.type(field(), "Par");
    expect(field()).toHaveAttribute("aria-expanded", "true");
    const list = screen.getByRole("listbox", { name: "Matching places" });
    expect(field()).toHaveAttribute("aria-controls", list.id);
    const first = screen.getByRole("option", { name: /Paris/ });
    expect(first).toHaveAttribute("aria-selected", "true");
    expect(field()).toHaveAttribute("aria-activedescendant", first.id);
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowUp}{Enter}");
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "parma" }));
    expect(field()).toHaveValue("Parma");
    expect(field()).toHaveAttribute("aria-expanded", "false");
  });

  it("picks with a click and keeps focus in the field", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<PlaceField onSelect={onSelect} />);
    await user.type(field(), "Par");
    await user.hover(screen.getByRole("option", { name: /Parsons/ }));
    expect(screen.getByRole("option", { name: /Parsons/ })).toHaveAttribute("aria-selected", "true");
    await user.click(screen.getByRole("option", { name: /Parsons/ }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "pars" }));
    expect(field()).toHaveFocus();
  });

  it("closes on Escape without closing what it's in, and ArrowDown or Enter brings the list back", async () => {
    const user = userEvent.setup();
    const onOuterKey = vi.fn();
    render(
      <div onKeyDown={(event) => event.key === "Escape" && onOuterKey()}>
        <PlaceField />
      </div>
    );
    await user.type(field(), "Par");
    await user.keyboard("{Escape}");
    expect(field()).toHaveAttribute("aria-expanded", "false");
    expect(field()).not.toHaveAttribute("aria-activedescendant");
    expect(onOuterKey).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(onOuterKey).toHaveBeenCalledTimes(1);
    await user.keyboard("{ArrowDown}");
    expect(field()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("option", { name: /Paris/ })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{Escape}{Enter}");
    expect(field()).toHaveAttribute("aria-expanded", "true");
  });

  it("stays closed when re-rendered with the same suggestions", async () => {
    const user = userEvent.setup();
    render(<PlaceField />);
    await user.type(field(), "Par");
    await user.keyboard("{Escape}");
    // Typing re-renders the field, which builds a new array of the same options.
    await user.keyboard("i");
    expect(field()).toHaveValue("Pari");
    expect(field()).toHaveAttribute("aria-expanded", "false");
  });

  it("leaves the list on Tab without picking, and reopens it on focus with nothing highlighted", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<PlaceField onSelect={onSelect} />);
    await user.type(field(), "Par");
    await user.tab();
    expect(screen.getByRole("button", { name: "Next" })).toHaveFocus();
    expect(field()).toHaveAttribute("aria-expanded", "false");
    expect(onSelect).not.toHaveBeenCalled();
    await user.tab({ shift: true });
    expect(field()).toHaveAttribute("aria-expanded", "true");
    expect(field()).not.toHaveAttribute("aria-activedescendant");
    // Enter on an open list with nothing highlighted highlights the first suggestion.
    await user.keyboard("{Enter}");
    expect(screen.getByRole("option", { name: /Paris/ })).toHaveAttribute("aria-selected", "true");
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("calls onEnter when there is no list, and otherwise lets Enter submit", async () => {
    const user = userEvent.setup();
    const onEnter = vi.fn();
    const { unmount } = render(<PlaceField onEnter={onEnter} />);
    await user.type(field(), "Pa{Enter}");
    expect(onEnter).toHaveBeenCalledTimes(1);
    unmount();

    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    render(<PlaceField />);
    (field() as HTMLInputElement).form!.addEventListener("submit", onSubmit);
    await user.type(field(), "Pa{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("announces loading, shows a status message, and marks a picked option", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<PlaceField loading />);
    expect(screen.getByRole("status")).toHaveTextContent("Searching…");
    expect(screen.getByRole("status")).toHaveClass("sr-only");
    rerender(<PlaceField status="No places found" />);
    expect(screen.getByRole("status")).toHaveTextContent("No places found");
    await user.type(field(), "Par{Enter}");
    expect(field()).toHaveClass("border-accent");
    expect(screen.getByText("✓")).toBeInTheDocument();
  });

  it("treats suggestions as stale after an edit: Enter then searches instead of picking", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onEnter = vi.fn();
    const { rerender } = render(<Fixed options={places} onSelect={onSelect} onEnter={onEnter} />);
    await user.click(field());
    rerender(<Fixed options={places.slice(0, 2)} onSelect={onSelect} onEnter={onEnter} />);
    expect(field()).toHaveAttribute("aria-expanded", "true");
    await user.type(field(), "x");
    expect(field()).toHaveAttribute("aria-expanded", "false");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(field()).toHaveAttribute("aria-expanded", "false");
    expect(onSelect).not.toHaveBeenCalled();
    expect(onEnter).toHaveBeenCalledTimes(1);
  });

  it("doesn't bring back the suggestions a pick was made from", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const { rerender } = render(<Fixed options={[]} onSelect={onSelect} />);
    await user.click(field());
    rerender(<Fixed options={places} onSelect={onSelect} />);
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledTimes(1);
    await user.tab();
    await user.tab({ shift: true });
    expect(field()).toHaveAttribute("aria-expanded", "false");
    await user.keyboard("{Enter}");
    expect(field()).toHaveAttribute("aria-expanded", "false");
  });

  it("holds suggestions that arrive after focus left until the field is focused again", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Fixed options={[]} />);
    await user.click(field());
    await user.tab();
    rerender(<Fixed options={places} />);
    expect(field()).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("listbox", { hidden: true })).not.toBeVisible();
    await user.tab({ shift: true });
    expect(field()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("option", { name: /Paris/ })).toHaveAttribute("aria-selected", "true");
  });

  it("leaves Enter to an IME composition", () => {
    const onSelect = vi.fn();
    const { rerender } = render(<Fixed options={[]} onSelect={onSelect} />);
    field().focus();
    rerender(<Fixed options={places} onSelect={onSelect} />);
    fireEvent.keyDown(field(), { key: "Enter", isComposing: true });
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.keyDown(field(), { key: "Enter" });
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("scrolls the highlighted option into view", async () => {
    const user = userEvent.setup();
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    const { rerender } = render(<Fixed options={[]} />);
    await user.click(field());
    rerender(<Fixed options={places} />);
    await user.keyboard("{ArrowDown}");
    expect(scrollIntoView).toHaveBeenLastCalledWith({ block: "nearest" });
    // @ts-expect-error -- jsdom has no scrollIntoView; remove the stub again.
    delete Element.prototype.scrollIntoView;
  });

  it("passes input props through", () => {
    render(
      <>
        <p id="place-error">Pick a place from the list</p>
        <PlaceFieldWith aria-invalid aria-describedby="place-error" />
      </>
    );
    expect(screen.getByRole("combobox")).toHaveAccessibleDescription("Pick a place from the list");
    expect(screen.getByRole("combobox")).toHaveAttribute("autocomplete", "off");
  });
});

/** A field whose options the test sets directly, as an app's search results. */
function Fixed({
  options,
  onSelect = () => {},
  onEnter,
}: {
  options: ComboboxOption[];
  onSelect?: (option: ComboboxOption) => void;
  onEnter?: () => void;
}) {
  const [text, setText] = useState("Par");
  return (
    <>
      <Combobox
        aria-label="Birth place"
        value={text}
        onValueChange={setText}
        options={options}
        onSelect={onSelect}
        onEnter={onEnter}
        listLabel="Matching places"
      />
      <button type="button">Next</button>
    </>
  );
}

function PlaceFieldWith(props: { "aria-invalid": boolean; "aria-describedby": string }) {
  return (
    <Combobox
      {...props}
      aria-label="Birth place"
      value=""
      onValueChange={() => {}}
      options={[]}
      onSelect={() => {}}
      listLabel="Matching places"
    />
  );
}
