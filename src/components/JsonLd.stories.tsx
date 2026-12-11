import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { JsonLd, breadcrumbs } from "./JsonLd.js";

const meta = {
  title: "Components/JsonLd",
  component: JsonLd,
  parameters: { layout: "padded" },
  args: {
    data: breadcrumbs([
      ["Home", "https://example.com/"],
      ["Journal", "https://example.com/journal"],
    ]),
  },
  // JsonLd renders nothing visible, so the story shows the JSON it writes next to it.
  render: (args) => (
    <div className="max-w-xl font-sans text-sm text-arcana-mist">
      <p className="mb-2">
        Renders an invisible <code>application/ld+json</code> script with:
      </p>
      <pre className="overflow-x-auto rounded-lg border border-arcana-accent/20 p-4 text-xs text-arcana-parchment">
        {JSON.stringify(args.data, null, 2)}
      </pre>
      <JsonLd {...args} />
    </div>
  ),
} satisfies Meta<typeof JsonLd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Breadcrumbs: Story = {
  play: async ({ canvasElement, args }) => {
    const script = canvasElement.querySelector('script[type="application/ld+json"]');
    await expect(script).not.toBeNull();
    await expect(JSON.parse(script?.textContent ?? "")).toEqual(args.data);
  },
};

/** A value that looks like a closing tag stays inside the script: `<` is written as `\u003c`. */
export const EscapedValue: Story = {
  args: { data: { "@context": "https://schema.org", "@type": "Thing", name: "</script><b>not markup</b>" } },
  play: async ({ canvasElement, args }) => {
    await expect(canvasElement.querySelector("b")).toBeNull();
    const script = canvasElement.querySelector('script[type="application/ld+json"]');
    await expect(script?.textContent).toContain("\\u003c/script>");
    await expect(JSON.parse(script?.textContent ?? "")).toEqual(args.data);
  },
};
