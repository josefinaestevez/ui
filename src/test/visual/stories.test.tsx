import {
  composeStories,
  type composeStory,
  type Meta,
} from "@storybook/react-vite";
import { render } from "@testing-library/react";
import { commands, page } from "vitest/browser";
import preview from "../../../.storybook/preview.js";

declare module "vitest/browser" {
  interface BrowserCommands {
    setReducedMotion: (reduce: boolean) => Promise<void>;
  }
}

/*
 * A screenshot of every story, compared with the Linux baselines in __screenshots__/
 * (README: "Visual regression tests"). Stories render without their `play` function (a story
 * can set `parameters.visual`, e.g. to open a dialog), at the
 * project's fixed 800×600 viewport (or the story's own viewport global), with every font face
 * loaded and animations stopped. Stories tagged `motion` also get a frame of their animations,
 * with and without `prefers-reduced-motion: reduce`.
 */
type StoryModule = Record<string, unknown> & { default: Meta };
type ComposedStory = ReturnType<typeof composeStory>;
const modules = import.meta.glob<StoryModule>("../../**/*.stories.tsx", {
  eager: true,
});

const DEFAULT_VIEWPORT = { width: 800, height: 600 };
// Where the `motion` screenshots freeze each animation: half-way through, at most 300 ms in (a
// third of a spin), so a change to the keyframes, their timing or the reduced-motion overrides shows up.
const MOTION_FRAME = 300;

/**
 * Per-story options, set with `parameters: { visual: { … } }`:
 * - `args`: rendered with these args instead (e.g. `{ open: true }` for Dialog).
 * - `page`: screenshot the whole viewport rather than the story's box, for content in the top
 *   layer such as a modal `<dialog>` and its backdrop.
 */
interface VisualParameters {
  args?: Record<string, unknown>;
  page?: boolean;
}

beforeAll(async () => {
  // Load every face up front (fontsource splits them by unicode range and loads them lazily),
  // so no screenshot is taken with a fallback font.
  await Promise.all(Array.from(document.fonts, (face) => face.load()));
  await document.fonts.ready;
});

afterEach(async () => {
  await commands.setReducedMotion(false);
  await page.viewport(DEFAULT_VIEWPORT.width, DEFAULT_VIEWPORT.height);
});

/** The story's viewport global (e.g. Header's narrow screens), resolved from its options. */
function storyViewport(story: {
  parameters: Record<string, unknown>;
  globals?: Record<string, unknown>;
}) {
  const global = story.globals?.viewport as
    { value?: string; isRotated?: boolean } | undefined;
  const value = global?.value;
  if (!value) return DEFAULT_VIEWPORT;
  const options = (
    story.parameters.viewport as {
      options?: Record<string, { styles: { width: string; height: string } }>;
    }
  )?.options;
  const styles = options?.[value]?.styles;
  if (!styles) throw new Error(`Unknown viewport "${value}"`);
  const width = Number.parseInt(styles.width, 10);
  const height = Number.parseInt(styles.height, 10);
  return global.isRotated
    ? { width: height, height: width }
    : { width, height };
}

/** Mimics Storybook's `layout` parameter: fullscreen stories span the page, others get padding. */
async function renderStory(Story: ComposedStory) {
  const visual = (Story.parameters.visual ?? {}) as VisualParameters;
  const fullscreen = Story.parameters.layout === "fullscreen";
  const className = visual.page
    ? "h-dvh w-full p-4"
    : fullscreen
      ? "w-full"
      : "w-fit p-4";
  const { container } = render(
    <div data-testid="story" className={className}>
      <Story {...visual.args} />
    </div>
  );
  await document.fonts.ready;
  return page.elementLocator(container.querySelector("[data-testid=story]")!);
}

/** Pauses every running animation half-way (at most `MOTION_FRAME` ms in), so the frame is deterministic. */
function freezeAnimations() {
  for (const animation of document.getAnimations()) {
    // Theme animations fill `both`, so a finished one is still listed and frozen here.
    const timing = animation.effect?.getComputedTiming();
    const duration = Number(timing?.duration ?? 0);
    animation.pause();
    animation.currentTime =
      (timing?.delay ?? 0) + Math.min(MOTION_FRAME, duration / 2);
  }
}

for (const [path, module] of Object.entries(modules)) {
  const stories = Object.entries(composeStories(module, preview)) as [
    string,
    ComposedStory,
  ][];
  describe(module.default.title ?? path, () => {
    for (const [name, Story] of stories) {
      // The story's own globals over its meta's (composed stories don't expose merged globals).
      const globals = {
        ...module.default.globals,
        ...(module[name] as { globals?: Record<string, unknown> }).globals,
      };
      const id = Story.id;

      // Inside each test, so an unknown viewport fails that story rather than the whole file.
      const applyViewport = async () => {
        const { width, height } = storyViewport({
          parameters: Story.parameters,
          globals,
        });
        await page.viewport(width, height);
      };

      test(name, async () => {
        await applyViewport();
        const story = await renderStory(Story);
        // Playwright finishes finite animations and resets infinite ones before the screenshot.
        await expect.element(story).toMatchScreenshot(id, {
          screenshotOptions: { animations: "disabled", caret: "hide" },
        });
      });

      if (!Story.tags.includes("motion")) continue;

      for (const reduce of [false, true]) {
        test(`${name}: animation frame${reduce ? ", reduced motion" : ""}`, async () => {
          await applyViewport();
          await commands.setReducedMotion(reduce);
          const story = await renderStory(Story);
          freezeAnimations();
          await expect
            .element(story)
            .toMatchScreenshot(
              `${reduce ? "reduced-motion" : "motion"}/${id}`,
              {
                screenshotOptions: { animations: "allow", caret: "hide" },
              }
            );
        });
      }
    }
  });
}
