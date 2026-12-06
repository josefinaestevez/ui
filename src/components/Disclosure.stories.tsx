import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Card } from "./Card.js";
import { Disclosure } from "./Disclosure.js";

const terms = [
  {
    term: "Conjunction",
    definition: "Two planets at the same degree: their energies merge.",
  },
  {
    term: "Square",
    definition: "Planets 90° apart: tension that pushes for change.",
  },
  {
    term: "Trine",
    definition: "Planets 120° apart: an easy, supportive flow.",
  },
];

const meta = {
  title: "Components/Disclosure",
  component: Disclosure,
  parameters: { layout: "padded" },
  args: {
    summary: "How to read this",
    children: (
      <p>
        Each transit is an angle between a planet in the sky today and one in
        your birth chart.
      </p>
    ),
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["inline", "card"] },
  },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof Disclosure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Inline: Story = {
  /**
   * The summary is focusable and toggles the content. Tab order and Enter/Space are checked
   * with real key presses in `src/test/browser/keyboard.test.tsx`: the synthetic events
   * `userEvent` dispatches here don't trigger `<summary>`'s native activation.
   */
  play: async ({ canvas, userEvent }) => {
    const details = canvas.getByRole("group");
    // `<summary>` has no ARIA role Testing Library can query, so find it from its text.
    const summary = canvas.getByText("How to read this").closest("summary")!;
    const content = canvas.getByText(/Each transit is an angle/);
    summary.focus();
    await expect(summary).toHaveFocus();
    await expect(content).not.toBeVisible();

    await userEvent.click(summary);
    await expect(details).toHaveAttribute("open");
    await expect(content).toBeVisible();

    await userEvent.click(summary);
    await expect(details).not.toHaveAttribute("open");
  },
};

export const CardVariant: Story = { name: "Card", args: { variant: "card" } };

export const OpenByDefault: Story = {
  args: { variant: "card", defaultOpen: true },
};

/** Inside a Card, like the glossary under each transit in Phase. */
export const InCard: Story = {
  render: (args) => (
    <Card as="article" eyebrow="Strong" title="Saturn square natal Sun">
      <p className="font-sans text-sm leading-relaxed text-arcana-mist">
        A period of testing structures.
      </p>
      <Disclosure {...args} summary="Terms in this card" className="mt-4">
        <dl className="space-y-2 border-l border-arcana-accent/15 pl-3 text-xs">
          {terms.map(({ term, definition }) => (
            <div key={term}>
              <dt className="font-medium text-arcana-parchment/80">{term}</dt>
              <dd>{definition}</dd>
            </div>
          ))}
        </dl>
      </Disclosure>
    </Card>
  ),
};

/** Disclosures sharing a `name` form an exclusive accordion: opening one closes the others. */
export const ExclusiveAccordion: Story = {
  render: (args) => (
    <div className="space-y-3">
      {terms.map(({ term, definition }) => (
        <Disclosure
          key={term}
          {...args}
          variant="card"
          name="glossary"
          summary={term}
        >
          <p>{definition}</p>
        </Disclosure>
      ))}
    </div>
  ),
};
