import type { Meta, StoryObj } from "@storybook/react-vite";

const colors = [
  {
    name: "arcana-accent",
    value: "#a78bfa",
    use: "Accent, primary actions, focus rings",
  },
  {
    name: "arcana-ink",
    value: "#0d0d0f",
    use: "Page background, text on accent",
  },
  { name: "arcana-parchment", value: "#f5ecd7", use: "Body text, headings" },
  {
    name: "arcana-mist",
    value: "#a89f94",
    use: "Secondary text, hover state of muted text",
  },
  {
    name: "arcana-muted",
    value: "#8f877e",
    use: "Muted text: captions, labels, navigation. Use instead of fading mist with opacity",
  },
  {
    name: "arcana-danger",
    value: "#f87171",
    use: "Destructive actions, error text",
  },
];

const meta = {
  title: "Introduction/Tokens",
  parameters: { layout: "padded" },
  tags: ["!autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Colors: Story = {
  render: () => (
    <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
      {colors.map((color) => (
        <div key={color.name} className="flex items-center gap-4 rounded-xl border border-arcana-accent/15 p-4">
          <div
            className="size-14 shrink-0 rounded-lg border border-arcana-mist/20"
            style={{ background: color.value }}
          />
          <div className="font-sans text-sm">
            <p className="font-medium text-arcana-parchment">{color.name}</p>
            <p className="text-arcana-mist">{color.value}</p>
            <p className="text-xs text-arcana-muted">{color.use}</p>
          </div>
        </div>
      ))}
    </div>
  ),
};

export const Typography: Story = {
  render: () => (
    <div className="max-w-3xl space-y-8">
      <section>
        <p className="mb-2 font-sans text-xs uppercase tracking-widest text-arcana-accent">
          font-serif · Cormorant Garamond
        </p>
        <p className="font-serif text-5xl font-light text-arcana-parchment">What&apos;s moving in your sky</p>
        <p className="font-serif text-2xl text-arcana-parchment">Tarot for self-reflection</p>
      </section>
      <section>
        <p className="mb-2 font-sans text-xs uppercase tracking-widest text-arcana-accent">font-sans · Inter</p>
        <p className="font-sans text-lg text-arcana-mist">
          Understand the planetary transits active in your life right now, explained in plain language.
        </p>
        <p className="font-sans text-xs uppercase tracking-widest text-arcana-muted">Navigation · Labels</p>
      </section>
    </div>
  ),
};

/**
 * `arcana-title` and `arcana-eyebrow` are utilities in theme.css, usable on any element. Add a size,
 * colour or weight utility next to them to override that part.
 */
export const TextStyles: Story = {
  render: () => (
    <div className="max-w-3xl space-y-8">
      <section>
        <p className="arcana-eyebrow mb-2">arcana-eyebrow</p>
        <h2 className="arcana-title">arcana-title</h2>
      </section>
      <section>
        <p className="arcana-eyebrow mb-2 text-arcana-muted">arcana-eyebrow text-arcana-muted</p>
        <h2 className="arcana-title text-4xl font-light">arcana-title text-4xl font-light</h2>
      </section>
      <dl className="grid gap-2 font-sans text-sm text-arcana-mist sm:grid-cols-[auto_1fr] sm:gap-x-6">
        <dt className="font-medium text-arcana-parchment">arcana-title</dt>
        <dd>font-serif text-3xl text-arcana-parchment</dd>
        <dt className="font-medium text-arcana-parchment">arcana-eyebrow</dt>
        <dd>font-sans text-xs font-medium uppercase tracking-widest text-arcana-accent</dd>
      </dl>
    </div>
  ),
};

/** Tagged `motion`: the visual tests also capture a frame of it with and without reduced motion. */
export const Motion: Story = {
  tags: ["motion"],
  render: () => (
    <div className="flex items-center gap-12 font-sans text-xs text-arcana-mist">
      <div className="flex flex-col items-center gap-3">
        <span className="animate-pulse-glow font-serif text-5xl text-arcana-accent">✦</span>
        animate-pulse-glow
      </div>
      <div className="flex flex-col items-center gap-3">
        <div className="animate-card-enter h-20 w-14 rounded-md border border-arcana-accent/40 bg-arcana-accent/10" />
        animate-card-enter
      </div>
      <div className="flex flex-col items-center gap-3">
        <div className="relative h-20 w-14 overflow-hidden">
          <span aria-hidden className="animate-float-down absolute left-1/2 top-0 -translate-x-1/2 text-arcana-accent">
            ✦
          </span>
        </div>
        animate-float-down
      </div>
    </div>
  ),
};
