import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Combobox, type ComboboxOption } from "./Combobox.js";

const places: ComboboxOption[] = [
  { id: "paris", label: "Paris", description: "Île-de-France, Metropolitan France, France" },
  { id: "parma", label: "Parma", description: "Emilia-Romagna, Italy" },
  { id: "paraty", label: "Paraty", description: "Rio de Janeiro, Brazil" },
];

interface StoryArgs {
  value: string;
  /** Show the suggestions just after mounting, as they would arrive from a search. */
  suggest: boolean;
  loading?: boolean;
  confirmed?: boolean;
  status?: string;
}

/** An app-like field: suggestions for three letters or more, a check mark once one is picked. */
function PlaceField({ value: initial, suggest, loading, confirmed: initiallyConfirmed, status }: StoryArgs) {
  const [text, setText] = useState(initial);
  const [confirmed, setConfirmed] = useState(Boolean(initiallyConfirmed));
  const [options, setOptions] = useState<ComboboxOption[]>([]);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!suggest) return;
    // The list shows while the field has focus.
    input.current?.focus();
    // As a search's results would: after the field is on the page.
    const timer = setTimeout(() => setOptions(places));
    return () => clearTimeout(timer);
  }, [suggest]);
  return (
    <div className="max-w-sm pb-72">
      <label htmlFor="birth-place" className="mb-1.5 block font-text text-sm text-text-secondary">
        Birth place
      </label>
      <Combobox
        ref={input}
        id="birth-place"
        placeholder="City or town"
        value={text}
        onValueChange={(next) => {
          setText(next);
          setConfirmed(false);
          setOptions(
            next.trim().length >= 3
              ? places.filter((place) => String(place.label).toLowerCase().startsWith(next.trim().toLowerCase()))
              : []
          );
        }}
        options={options}
        onSelect={(option) => {
          setText(`${String(option.label)}, ${String(option.description)}`);
          setConfirmed(true);
          setOptions([]);
        }}
        listLabel="Matching places"
        loading={loading}
        loadingLabel="Searching…"
        confirmed={confirmed}
        status={status}
      />
    </div>
  );
}

const meta = {
  title: "Components/Combobox",
  component: PlaceField,
  parameters: { layout: "padded" },
  args: { value: "", suggest: false },
} satisfies Meta<typeof PlaceField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Type three letters, move with the arrow keys and pick with Enter. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("combobox", { name: "Birth place" });
    await userEvent.type(field, "Par");
    await expect(field).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(field).toHaveValue("Parma, Emilia-Romagna, Italy");
    await expect(field).toHaveAttribute("aria-expanded", "false");
  },
};

/** The list open on the first suggestion, as search results arrive while the field has focus. */
export const Open: Story = { args: { value: "Par", suggest: true } };

export const Loading: Story = { args: { value: "Par", loading: true } };

export const NoMatches: Story = { args: { value: "Xyzzy", status: "No places found. Try a nearby city." } };

export const Picked: Story = {
  args: { value: "Paris, Île-de-France, Metropolitan France, France", confirmed: true },
};
