import type { Meta, StoryObj } from "@storybook/react-vite";

/**
 * Colour roles. Components use these names; an app themes the package by redefining them
 * (README, "Theming an app"). The `arcana-*` names still work as deprecated aliases until 0.13.0.
 */
const colors = [
  {
    name: "accent",
    alias: "arcana-accent",
    value: "#a78bfa",
    use: "Accent, primary actions, focus rings",
  },
  {
    name: "surface",
    alias: "arcana-ink",
    value: "#0d0d0f",
    use: "Page background, text on accent",
  },
  { name: "text", alias: "arcana-parchment", value: "#f5ecd7", use: "Body text, headings" },
  {
    name: "text-secondary",
    alias: "arcana-mist",
    value: "#a89f94",
    use: "Secondary text, hover state of muted text",
  },
  {
    name: "text-muted",
    alias: "arcana-muted",
    value: "#8f877e",
    use: "Muted text: captions, labels, navigation. Use instead of fading text-secondary with opacity",
  },
  {
    name: "danger",
    alias: "arcana-danger",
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
        <div key={color.name} className="flex items-center gap-4 rounded-xl border border-accent/15 p-4">
          <div
            className="size-14 shrink-0 rounded-lg border border-text-secondary/20"
            style={{ background: color.value }}
          />
          <div className="font-text text-sm">
            <p className="font-medium text-text">{color.name}</p>
            <p className="text-text-secondary">{color.value}</p>
            <p className="text-xs text-text-muted">Deprecated alias: {color.alias}</p>
            <p className="text-xs text-text-muted">{color.use}</p>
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
        <p className="mb-2 font-text text-xs uppercase tracking-widest text-accent">
          font-display · Cormorant Garamond (alias font-serif)
        </p>
        <p className="font-display text-5xl font-light text-text">What&apos;s moving in your sky</p>
        <p className="font-display text-2xl text-text">Tarot for self-reflection</p>
      </section>
      <section>
        <p className="mb-2 font-text text-xs uppercase tracking-widest text-accent">
          font-text · Inter (alias font-sans)
        </p>
        <p className="font-text text-lg text-text-secondary">
          Understand the planetary transits active in your life right now, explained in plain language.
        </p>
        <p className="font-text text-xs uppercase tracking-widest text-text-muted">Navigation · Labels</p>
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
        <p className="arcana-eyebrow mb-2 text-text-muted">arcana-eyebrow text-text-muted</p>
        <h2 className="arcana-title text-4xl font-light">arcana-title text-4xl font-light</h2>
      </section>
      <dl className="grid gap-2 font-text text-sm text-text-secondary sm:grid-cols-[auto_1fr] sm:gap-x-6">
        <dt className="font-medium text-text">arcana-title</dt>
        <dd>font-display text-3xl text-text</dd>
        <dt className="font-medium text-text">arcana-eyebrow</dt>
        <dd>font-text text-xs font-medium uppercase tracking-widest text-accent</dd>
      </dl>
    </div>
  ),
};

/** Tagged `motion`: the visual tests also capture a frame of it with and without reduced motion. */
export const Motion: Story = {
  tags: ["motion"],
  render: () => (
    <div className="flex items-center gap-12 font-text text-xs text-text-secondary">
      <div className="flex flex-col items-center gap-3">
        <span className="animate-pulse-glow font-display text-5xl text-accent">✦</span>
        animate-pulse-glow
      </div>
      <div className="flex flex-col items-center gap-3">
        <div className="animate-card-enter h-20 w-14 rounded-md border border-accent/40 bg-accent/10" />
        animate-card-enter
      </div>
      <div className="flex flex-col items-center gap-3">
        <div className="relative h-20 w-14 overflow-hidden">
          <span aria-hidden className="animate-float-down absolute left-1/2 top-0 -translate-x-1/2 text-accent">
            ✦
          </span>
        </div>
        animate-float-down
      </div>
    </div>
  ),
};
