import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card, cardVariants } from "./Card.js";

const meta = {
  title: "Components/Card",
  component: Card,
  parameters: { layout: "padded" },
  args: {
    children: (
      <p className="font-sans text-sm leading-relaxed text-arcana-mist">
        A period of testing structures and commitments. What holds up is worth
        keeping.
      </p>
    ),
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "muted", "accent"],
    },
    as: {
      control: "inline-radio",
      options: ["div", "section", "article", "li"],
    },
    headingLevel: { control: "inline-radio", options: [2, 3, 4, 5, 6] },
  },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithTitle: Story = {
  args: { as: "article", eyebrow: "Strong", title: "Saturn square natal Sun" },
};

export const Muted: Story = { args: { variant: "muted" } };

export const Accent: Story = {
  args: {
    as: "section",
    variant: "accent",
    eyebrow: "Your week",
    title: "A time to consolidate",
    headingLevel: 2,
  },
};

export const List: Story = {
  render: (args) => (
    <ul className="space-y-3">
      <Card
        {...args}
        as="li"
        eyebrow="Three cards"
        title="The Star, The Moon, The Sun"
      />
      <Card {...args} as="li" eyebrow="One card" title="The Hermit" />
    </ul>
  ),
};

/** `cardVariants` styles another element, such as a router link, as a card. */
export const LinkAsCard: Story = {
  render: () => (
    <a
      href="#entry"
      className={cardVariants({
        className:
          "block transition-colors hover:border-arcana-accent/30 focus-ring",
      })}
    >
      <p className="mb-2 font-sans text-xs uppercase tracking-widest text-arcana-accent">
        December 2, 2026
      </p>
      <p className="font-serif text-xl text-arcana-parchment">
        The Star, The Moon, The Sun
      </p>
    </a>
  ),
};
