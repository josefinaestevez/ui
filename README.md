# @josefinaestevez/ui

The shared design system behind [Veyra](https://veyra-one.vercel.app) and [Phase](https://phase-sandy.vercel.app): theme tokens for Tailwind CSS 4 and a small set of accessible React 19 components. Both apps consume this package, so a change to a colour, a font or the header lands in both in one release.

![Header, cards, a disclosure, buttons and the footer from the Storybook stories, on the ink background](docs/images/components.png)

The components as rendered in Storybook. **[Browse the Storybook](https://josefinaestevez.github.io/ui/)** (built from `main`, so it can be ahead of the latest npm release), or run it locally with `npm run storybook`. The image only shows on GitHub, not on npm.

What's inside:

- `theme.css`: colour and font roles (defaulting to the `arcana` palette, Cormorant Garamond and Inter), animations and base styles as a Tailwind 4 `@theme`, plus the `focus-ring`, `display-title` and `eyebrow` utilities. Each app can theme it under its own brand (see [Theming an app](#theming-an-app))
- `fonts.css`: self-hosted Cormorant Garamond and Inter (optional)
- Components: `Button`, `Card`, `Dialog`, `ConfirmDialog`, `Disclosure`, `Header`, `NavLink`, `LanguageSwitcher`, `Footer`, `Spinner`, `TextField`, `TextAreaField`, `SegmentedControl`, `Alert`, `Toast`, `NotFound`, `ErrorState`, `JsonLd`

The components carry no routing, auth or data logic. Links are rendered through an injectable `linkComponent`, so the package works with Next.js without depending on it. `AUDIT.md` explains how the two apps were reconciled.

## Stack

- React 19 and TypeScript, ESM-only, built with tsup (unbundled, `"use client"` kept per module).
- Tailwind CSS 4: tokens in a CSS `@theme`, variants with `class-variance-authority`, classes merged with `tailwind-merge`.
- Storybook 11, Vitest (jsdom for unit tests, Chromium via Playwright for stories, keyboard and screenshot tests), axe.
- Changesets and npm trusted publishing; Storybook hosted on GitHub Pages.

## Install

```sh
npm install @josefinaestevez/ui
```

Peer dependencies: `react` and `react-dom` 19, `tailwindcss` 4. Node 26 or later (`engines`).

## Tailwind setup

In the app's global stylesheet, import the theme after Tailwind:

```css
@import "tailwindcss";
@import "@josefinaestevez/ui/theme.css";
```

Tailwind does not scan `node_modules`, so the theme registers the package's compiled components as a source itself. If your setup ignores that, or you prefer to be explicit, add the path relative to the stylesheet (this example is for `app/globals.css`):

```css
@source "../node_modules/@josefinaestevez/ui/dist";
```

### Upgrading an app

Veyra and Phase both consume the package (each app's `package.json` has its range): their `globals.css` imports `theme.css` instead of defining the palette, and their headers, footers, buttons, cards and disclosures come from here. Before upgrading, read `CHANGELOG.md`. 0.5.0 needs no code changes unless an app passes its own `aria-current` to an active `NavLink`, which now always gets `"page"`. 0.7.0 names colours and fonts by role (see [Theming an app](#theming-an-app)), and 0.13.0 removes the old `arcana-*`, `font-serif` and `font-sans` names and renames `arcana-title` and `arcana-eyebrow` (see [Moving off the old names](#moving-off-the-old-names)). An app that sets its palette on the old variables (`--color-arcana-*`, `--font-serif`, `--font-sans`) in its own `@theme` must rename them to the roles from 0.7.0, or the components (which read the roles) go back to the default palette; the rename below does it. In app code, keep to what the components assume:

- **No faded text.** Use `text-text-muted` instead of `text-text-secondary/40`–`/70`, and full `text-accent` instead of `text-accent/40`–`/80`: the faded versions fail AA contrast (see [Colours](#colours)).
- **One focus ring.** Use the `focus-ring` utility on the app's own links and controls, not `focus-visible:ring-*`.
- **No `motion-reduce:` overrides** for the theme animations or `Spinner`: they already respect reduced motion (see [Usage with Next.js](#usage-with-nextjs)).
- **No global `transition` on `*`.** `AUDIT.md` explains why the package dropped it.
- **Plain `className` overrides.** A `className` replaces the conflicting base classes (see [Overriding styles](#overriding-styles)), so no `max-sm:[&>div]:…` reaching into a component's internals or `size={null}` workarounds.
- **Tests query `LanguageSwitcher` buttons by their full name**, the label followed by the language name ("EN English").

### Moving off the old names

0.7.0 deprecated the old colour and font names, and 0.13.0 removes them and renames the two text styles. Rename them in an app before or as it upgrades to 0.13.0 (on 0.7.x to 0.12.x both colour and font names work):

| Removed in 0.13.0                                    | Use instead                                 |
| ---------------------------------------------------- | ------------------------------------------- |
| `arcana-ink` (`bg-arcana-ink`, `--color-arcana-ink`) | `surface` (`bg-surface`, `--color-surface`) |
| `arcana-parchment`                                   | `text` (`text-text`)                        |
| `arcana-mist`                                        | `text-secondary` (`text-text-secondary`)    |
| `arcana-muted`                                       | `text-muted` (`text-text-muted`)            |
| `arcana-accent`                                      | `accent`                                    |
| `arcana-danger`                                      | `danger`                                    |
| `font-serif` (`--font-serif`)                        | `font-display` (`--font-display`)           |
| `font-sans` (`--font-sans`)                          | `font-text` (`--font-text`)                 |
| `arcana-title`                                       | `display-title`                             |
| `arcana-eyebrow`                                     | `eyebrow`                                   |

The rename is the same in every utility (`text-`, `bg-`, `border-`, `ring-`, `from-`…), with or without an opacity modifier, and in the CSS variables. From the app's root (`perl` behaves the same on macOS and Linux, unlike `sed -i`):

```sh
grep -rlE --null 'arcana-(ink|parchment|mist|muted|accent|danger|title|eyebrow)|font-(serif|sans)' app components lib src e2e --include='*.ts*' --include='*.js*' --include='*.css' --include='*.md*' 2>/dev/null \
  | xargs -0 perl -pi -e 's/\barcana-ink\b/surface/g; s/\barcana-parchment\b/text/g; s/\barcana-mist\b/text-secondary/g; s/\barcana-muted\b/text-muted/g; s/\barcana-accent\b/accent/g; s/\barcana-danger\b/danger/g; s/\bfont-serif\b/font-display/g; s/\bfont-sans\b/font-text/g; s/\barcana-title\b/display-title/g; s/\barcana-eyebrow\b/eyebrow/g'
grep -rnE 'arcana-(ink|parchment|mist|muted|accent|danger|title|eyebrow)|font-(serif|sans)' . --include='*.ts*' --include='*.js*' --include='*.css' --exclude-dir=node_modules --exclude-dir=.next   # should print nothing
```

Run the app's tests and look at a few pages afterwards: nothing fails the build if a name is missed. Tailwind silently skips an `arcana-*` utility it doesn't know, so the element renders unstyled, and `font-serif` and `font-sans` still exist but use Tailwind's default stacks instead of the theme's faces.

## Colours

Colours are named by role, so an app can give them its own values (see [Theming an app](#theming-an-app)). The defaults are the arcana palette. The old `arcana-*` names were removed in 0.13.0 (see [Moving off the old names](#moving-off-the-old-names)).

| Role             | Default   | Use                                       |
| ---------------- | --------- | ----------------------------------------- |
| `surface`        | `#0d0d0f` | Page background, text on accent           |
| `text`           | `#f5ecd7` | Body text, headings                       |
| `accent`         | `#a78bfa` | Accent, primary actions, focus rings      |
| `text-secondary` | `#a89f94` | Secondary text, hover state of muted text |
| `text-muted`     | `#8f877e` | Muted text: captions, labels, navigation  |
| `danger`         | `#f87171` | Destructive actions, error text           |

Every default text colour meets WCAG AA (4.5:1) on `surface` and on the card surfaces; `AUDIT.md` lists the ratios. For de-emphasised text use `text-text-muted`; **don't fade `text-secondary` with opacity** (`text-text-secondary/50` is 2.68:1 on the default surface and fails AA). Opacity modifiers are fine for borders, backgrounds and decorative glyphs hidden from assistive tech.

```diff
- <p className="text-xs text-text-secondary/50">Updated daily</p>
+ <p className="text-xs text-text-muted">Updated daily</p>
```

## Theming an app

Every component and the `focus-ring`, `display-title` and `eyebrow` utilities read the colour and font roles, so an app puts the package under its own brand by redefining them after the import, in its own `@theme` blocks (not in `:root`: Tailwind resolves a role's value into some utilities, such as opacity modifiers' fallbacks and the font utilities).:

```css
@import "tailwindcss";
@import "@josefinaestevez/ui/theme.css";

@theme {
  --color-surface: #0a0a0b;
  --color-text: #eeeae2;
  --color-text-muted: #9a968f;
  --color-accent: #9fb7bc;
}

/* Inline, like the theme's own font roles, so next/font's variable resolves where it is used. */
@theme inline {
  --font-display: var(--font-newsreader, "Newsreader"), Georgia, serif;
}
```

Inputs keep `scheme-dark` (native date pickers, autofill and scrollbars drawn dark), so a light theme also needs `scheme-light` on its fields (`inputClassName`) or on the page.

Override only the roles that change. The contrast checks in this package cover the default palette only, so check new values yourself: every text role at least 4.5:1 on `surface` and on `accent/5` and `accent/10` over it, `surface` at least 4.5:1 on `accent` (primary `Button` text), and `accent/60` and `danger` at least 3:1 on `surface` (field borders).

## Text styles

`theme.css` defines two text utilities, usable on any element:

| Utility         | Classes                                                               | Use                               |
| --------------- | --------------------------------------------------------------------- | --------------------------------- |
| `display-title` | `font-display text-3xl text-text`                                     | Page and section titles           |
| `eyebrow`       | `font-text text-xs font-medium uppercase tracking-widest text-accent` | Small uppercase labels above them |

Add a utility next to them to change one part: `<h1 className="display-title sm:text-4xl">`, `<p className="eyebrow text-text-muted">`. Tailwind puts single-property utilities after these, so the override wins without `!`. Use them on your own elements rather than in a component's `className`: tailwind-merge doesn't know what they set, so a component's own `text-*` or `font-*` class would still win over them.

## Fonts

Two font roles: `font-display` for titles (`display-title` uses it) and `font-text` for everything else, including the page's default font. By default they read `--font-cormorant` and `--font-inter`, falling back to the family names `"Cormorant Garamond"` and `"Inter Variable"`.

**Next.js (recommended): keep `next/font`.** It preloads and subsets the fonts and avoids layout shift. Use the same variable names:

```tsx
import { Cormorant_Garamond, Inter } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cormorant",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

// <html className={`${cormorant.variable} ${inter.variable}`}>
```

**Anywhere else (Storybook, Vite):** install the optional peers and import the bundled stylesheet:

```sh
npm install @fontsource/cormorant-garamond @fontsource-variable/inter
```

```ts
import "@josefinaestevez/ui/fonts.css";
```

The package is ESM-only. Bundlers (Next.js, Vite, Vitest) handle it as is; Jest in CommonJS mode needs it added to `transformIgnorePatterns` so it gets transformed.

## Usage with Next.js

`Header`, `NavLink`, `Footer`, `Card`, `Disclosure`, `Spinner`, `Divider`, `TextField`, `Checkbox`, `Radio`, `Alert`, `NotFound` and `JsonLd` have no client-side state and render in Server Components (`Header`'s menu button, with `menuLabel`, is a small client component of its own, so `Header` still takes `next/link` from a Server Component) (`Alert`'s `onDismiss`, `ErrorState`'s `onRetry` and an `onChange` on `Checkbox` or `Radio` are functions, so pass them from a Client Component). `Button`, `Dialog`, `ConfirmDialog`, `LanguageSwitcher`, `SegmentedControl`, `Combobox`, `TextAreaField`, `LoadingState` and `ToastProvider` (with `useToast`) are marked `"use client"`. `Button` can be rendered from Server Components (`<Button type="submit" aria-disabled>` included) as long as you don't pass functions such as `onClick` from there; `LanguageSwitcher`, `SegmentedControl`, `Combobox`, `Dialog` and `ConfirmDialog` need a function (`onChange`, `onValueChange`, `onOpenChange`, `onConfirm`), so render them from a Client Component. `TextAreaField` keeps its character count in client state and `LoadingState` its announcement, but both take only serializable props, so Server Components can render them. `buttonVariants`, `cardVariants`, `inputVariants` and `breadcrumbs` are plain functions, callable in Server Components.

```tsx
import Link from "next/link";
import { Button, Footer, Header } from "@josefinaestevez/ui";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header
        brand="Veyra"
        brandLabel="Veyra — return to home"
        linkComponent={Link}
        items={[
          { href: "/the-tarot", label: "The Tarot" },
          {
            href: "/journal",
            label: "Journal",
            active: true,
            linkProps: { prefetch: false },
          },
        ]}
        actions={
          <Button variant="ghost" size="sm">
            Sign in
          </Button>
        }
      />
      {children}
      <Footer
        linkComponent={Link}
        links={[{ href: "/feedback", label: "Feedback" }]}
      />
    </>
  );
}
```

`NavLink` also accepts the link component's own props, so `<NavLink href="/journal" linkComponent={Link} prefetch={false}>` type-checks. Header items and Footer links pass them through `linkProps`, typed from the `linkComponent` you give the Header or Footer.

Below the `sm` breakpoint (640px) the Header puts the brand and actions on one row and the nav on a full-width row under them, so the header is about 105px tall instead of 61px when it has nav items (57px without them). With `fixed`, offset the page content by that height on small screens (for example `pt-28 sm:pt-16`). When the links don't fit one row on a phone (four or more, or long translated labels), pass `menuLabel` (for example `"Menu"`, or `"Menú"`): below `sm` the nav then collapses behind a menu button at the end of the row, so the header stays one row (61px) and the links open as a list under it; Escape, a click outside the header or a chosen link closes it. From `sm` up nothing changes. Nav links, footer links, language buttons and disclosure summaries are at least 44px tall. An item with `menuOnly: true` shows only below `sm`, in that menu (or the nav row without `menuLabel`): use it for links that wider screens show elsewhere, such as Glossary or Feedback in the footer. `menuContent` adds anything else to that menu, after the links and only below `sm`, so a phone has one menu instead of two: for example an account section with the signed-in email, its links and a sign-out button, whose dropdown in `actions` the app hides below `sm` (`hidden sm:block`). With `menuContent` the menu button shows even without `items` (a home page with only the account), and when every item is `menuOnly` the nav takes no space from `sm` up. A link in `menuContent` closes the menu like the nav links; a button doesn't, so it can show its own result there (a failed sign-out, say).

Motion respects `prefers-reduced-motion` by default: the floating particles (`animate-float-down`) are hidden, `animate-pulse-glow` stops, `animate-card-enter`, `animate-dialog-enter` and `animate-toast-enter` fade in without moving, `Spinner` pulses instead of rotating, and smooth scrolling is off. Apps don't need `motion-reduce:` overrides for these. To keep one running anyway, use an arbitrary value (`motion-reduce:animate-[pulse-glow_2s_ease-in-out_infinite]`); a plain `animate-*` class on `Spinner` replaces its spin, and a `motion-reduce:` one replaces its pulse.

Every interactive component uses one focus ring, the `focus-ring` utility from the theme. Use it on your own links and controls too: `<Link className="focus-ring rounded-sm">`.

`Button` with `isLoading` stays focusable (`aria-disabled` and `aria-busy`) and ignores clicks and form submits, so keyboard users don't lose their place. `aria-disabled` on its own does the same without the busy state (only the click and submit are cancelled; other handlers you pass, like `onKeyDown`, still run), for an unavailable action that should stay discoverable; `disabled` removes the button from the tab order. Loading is client state, so `isLoading` usually comes from a Client Component. `Spinner` is a labelled image, not a live region; to announce loading, update text in a persistent `role="status"` element in your app.

`LanguageSwitcher` is controlled, so it plugs into whatever i18n state the app has. Each button shows `label` and is named by it followed by `name` in visually hidden text ("EN English"), so the accessible name contains the visible text:

```tsx
"use client";

import { LanguageSwitcher } from "@josefinaestevez/ui";
import { useLanguage } from "@/contexts/LanguageContext";

const languages = [
  { code: "en", label: "EN", name: "English" },
  { code: "es", label: "ES", name: "Español" },
] as const;

export function Languages() {
  const { language, setLanguage } = useLanguage();
  return (
    <LanguageSwitcher
      languages={languages}
      value={language}
      onChange={setLanguage}
    />
  );
}
```

Where space is short, as in a footer on a phone, `variant="compact"` shows a globe and the current language's `label` instead, over a native `<select>` named by the switcher's `label` ("Language") that lists each `name`, so a tap opens the device's own list. Tests pick a language with `getByRole("combobox", { name: "Language" })` and `selectOption`.

To style a link as a button, use the exported variants: `<Link href="/transits" className={buttonVariants({ size: "lg" })}>`.

A button's corners come from the theme's `--radius-button` (6px by default), so an app sets its button shape once, in the same `@theme` block as its palette. Phase makes every button a pill:

```css
@theme {
  --radius-button: 9999px;
}
```

`shape` overrides it for one button: `shape="pill"` is fully rounded and `shape="rounded"` has 6px corners, whatever the theme says. It only changes the radius; padding still comes from `size`. The `rounded-button` utility gives other controls the same corners.

```tsx
<Button shape="pill">Calculate my transits</Button>
```

Every size is at least 44px tall (`min-h-11`), so small buttons keep a usable touch target; pass `className="min-h-0"` where a button must be shorter.

For a button that reads as a text link (Show more, Cancel, Edit), use `variant="link"`: no border, background or padding, underlined on hover, with the focus ring and a 44px touch target (`min-h-11 min-w-11`). `tone` sets its colour: `accent` (default), `muted` (hover to mist) or `danger`. Other variants ignore `tone`. It is meant to stand on its own; inside a sentence, pass `className="min-h-0 min-w-0 underline"` so it sits on the line and is not told apart from the text by colour alone.

```tsx
<Button variant="link" onClick={showMore}>Show more</Button>
<Button variant="link" tone="muted" size="sm" className="uppercase tracking-widest hover:no-underline">
  Sign in
</Button>
```

### Card and Disclosure

`Card` is the bordered surface used for content blocks. `variant` is `default` (the page surface, the usual card), `muted` (fainter, for secondary panels) or `accent` (tinted, for highlighted content). `as` renders a `div` (default), `section`, `article` or `li`. With a `title`, a `section` or `article` is labelled by it; `headingLevel` sets the heading (default `3`) and `eyebrow` adds a small label above it.

`Disclosure` is an expand/collapse built on `<details>`/`<summary>`, so it works without JavaScript. `defaultOpen` starts it expanded, and disclosures that share a `name` form an exclusive accordion (supported in current browsers; older ones let several stay open). The default (`variant="inline"`) is a small toggle in the accent colour, as wide as its text, with a chevron after it: use it under a paragraph or in a list row ("What this means", "Read more"). `variant="card"` is a section: the muted card surface, with the whole row as the toggle and the chevron at the far end ("Go deeper"). Keep to these two, so every expand/collapse in an app looks like one of them.

```tsx
import { Card, Disclosure } from "@josefinaestevez/ui";

<Card as="article" eyebrow="Strong" title="Saturn square natal Sun">
  <p className="text-sm text-text-secondary">A period of testing structures.</p>
  <Disclosure summary="Terms in this card" className="mt-4">
    <dl>…</dl>
  </Disclosure>
</Card>
```

To make a whole card a link, style the link with `cardVariants`: `<Link href="/journal" className={cardVariants({ className: "focus-ring block hover:border-accent/30" })}>`.

### Dialog

`Dialog` is a modal dialog on the native `<dialog>` element, opened with `showModal()`. The browser makes the rest of the page inert, shows it above everything (no `z-index` needed) and moves focus into it; Tab can't reach the page behind it. The `title` is rendered as an `h2` and names the dialog (`aria-labelledby`); the optional `description` describes it (`aria-describedby`).

It is controlled: `open` says whether it is shown and `onOpenChange(false)` is called when the user asks to close it (Escape, the close button, a backdrop click, or a `<form method="dialog">` inside it). The dialog closes when you set `open` to `false`, so app state and the screen never disagree, and you can refuse, for example while saving, by leaving it `true`. Keep it mounted, or render it only while open (`{isOpen && <Dialog open … />}`); either way focus returns to the element that had it before opening, usually the trigger. (Safari and Firefox on macOS don't focus a button when it is clicked, so after a mouse-opened dialog focus goes back to the page instead.)

```tsx
"use client";

import { useState } from "react";
import { Button, Dialog } from "@josefinaestevez/ui";

export function SignIn() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        Sign in
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Welcome back"
        description="Sign in to access your journal"
      >
        <form>…</form>
      </Dialog>
    </>
  );
}
```

- Focus starts on the first focusable element in the content (the close button is last in tab order, though it is shown top right). With no other control, it lands on the close button.
- `closeLabel` names the close button (default `"Close"`; pass the translation, e.g. `"Cerrar"`). `showCloseButton={false}` removes it when the content has its own Cancel button.
- `closeOnBackdropClick` (default `true`) closes on a click outside the panel; a press that starts inside (for example a text selection dragged out) doesn't count. Turn it off for forms where losing input would hurt.
- While a `Dialog` is open, `theme.css` stops the page behind it from scrolling (`overflow: hidden` on `html`, with `scrollbar-gutter: stable` so a scrolling page doesn't shift sideways), so no scroll-lock code is needed. It assumes the page scrolls on `html`, the default; an app that scrolls a `body` or wrapper with its own `overflow` isn't locked. A page too short to scroll gains a scrollbar gutter while the dialog is open; to avoid that, set `scrollbar-gutter: stable` on `html` in the app.
- If React hides an open `Dialog` without unmounting it (`<Activity mode="hidden">`, which Next.js uses for the previous route), it closes so the page doesn't stay inert, and reopens when shown again, without calling `onOpenChange`.
- It fades and rises in with `animate-dialog-enter`; with reduced motion it only fades.
- Your own `aria-describedby` is added after the description's id; `aria-labelledby` replaces the title as the name. `onClick` can call `preventDefault()` to stop a backdrop click from closing it.
- `className` goes on the `<dialog>` (the panel), merged last, so `className="max-w-lg"` widens it. The panel is a flex column only while open (`open:flex`); don't pass a plain display utility such as `flex` or `block`, which would override the browser's `display: none` while it is closed. When the content is taller than the screen, it scrolls under the title, and the close button stays in view.

### ConfirmDialog

`ConfirmDialog` asks before an action, on `Dialog`: `title` (the question, which names the dialog), `body` (its description), and Cancel and confirm buttons (`cancelLabel`, `confirmLabel`). Focus starts on Cancel, the safe choice, and returns to the trigger on close. Cancel, Escape and a backdrop click call `onCancel`; the confirm button calls `onConfirm`. While `busy`, the confirm button shows a spinner and the dialog can't be cancelled, so the parent closes it (or shows an error in `children`) when the action ends. `tone` is `danger` (default) or `primary`. `open` defaults to `true`, so it can be rendered only while asking:

```tsx
{confirming && (
  <ConfirmDialog
    title={t.deleteTitle}
    body={t.deleteBody}
    confirmLabel={t.delete}
    cancelLabel={t.cancel}
    busy={deleting}
    onConfirm={deleteReading}
    onCancel={() => setConfirming(false)}
  />
)}
```

### TextField

`TextField` is a labelled text input. The `label` is linked to the input and visible by default. `hideLabel` hides it visually (`sr-only`) while it still names the input; prefer a visible label, and use `hideLabel` only when the design already gives the context, such as a compact sign-in form under a "Sign in" heading. A placeholder alone is not a label: it disappears as soon as the user types. The required asterisk is hidden with the label, so show that the fields are required some other way (or that all are). An `error` and a `hint` appear under the input, in that order, and are linked with `aria-describedby` in the same order, so the error is read first; both can contain block elements; an `error` also sets `aria-invalid` and turns the border red. `required` adds a decorative asterisk and the native `required` attribute, which is what assistive tech announces. For fields marked optional instead, put the marker in the label.

Every other prop (`type`, `name`, `autoComplete`, `value`/`defaultValue`, `onChange`, `disabled`, `id`, your own `aria-describedby`…) and the `ref` go to the `input`. `className` styles the wrapper (layout, margins); `inputClassName` styles the input and is merged last, so it wins. It is meant for text-like types (`text`, `email`, `password`, `search`, `tel`, `url`, `number`, `date`, `time`), not checkboxes or radios. It has no client state, so it renders in Server Components; event handlers like `onChange` need a Client Component.

```tsx
<form className="space-y-4">
  <TextField
    label="Email"
    type="email"
    name="email"
    autoComplete="email"
    required
    error={errors.email}
  />
  <TextField
    label={
      <>
        Birth time <span className="text-text-muted">(optional)</span>
      </>
    }
    type="time"
    name="birthTime"
    hint="Leave it empty if you don't know it."
  />
</form>
```

Pass the error message itself, and `undefined` (or `""`) when there is none: `error={true}`, or a component that can render nothing (like a form library's `<ErrorMessage>`), still marks the field invalid. Join several messages into one string. The error is not a live region: when a submit fails, move focus to the first invalid field, and its error is read with it. To style an input `TextField` doesn't render (a combobox, a `select`), use `inputVariants`; set `aria-invalid` on it for the error border: `<input aria-invalid={invalid} className={inputVariants({ className: "pr-10" })} />`.

The input is 16px text (so iOS Safari doesn't zoom on focus), at least 44px tall, with the shared focus ring and a `border-accent/60` edge (3.24:1 on the default surface, for WCAG 1.4.11 non-text contrast; the apps' `accent/20` was 1.34:1). Placeholders use `text-muted`; don't use a placeholder in place of the label. To make the field shorter, pass `min-h-0` along with the smaller padding (`inputClassName="min-h-0 py-2"`): `py-*` doesn't replace `min-h-11`, and below 44px it is no longer a comfortable touch target.

### TextAreaField

`TextAreaField` is `TextField` for a `<textarea>`: the same `label`, `hideLabel`, `hint`, `error` and ref contract, with `textareaClassName` in place of `inputClassName`. It uses `inputVariants` with `rounded-xl p-4 leading-relaxed` and defaults to `rows={4}`. With `maxLength` and `showCount`, it shows the count under the field ("120/500"); the count is linked with `aria-describedby`, so it is read when the field gets focus rather than announced on every keystroke. `countFormat` translates it (`{count}` and `{max}` are replaced); it is a string, so Server Components can pass it. In an uncontrolled field the count also follows form resets.

```tsx
<TextAreaField
  label={t.feedback.message}
  name="message"
  maxLength={2000}
  showCount
  countFormat="{count} de {max}"
  required
/>
```

### Checkbox and Radio

A native checkbox or radio in a labelled row at least 44px tall, in the accent colour: `label` names it (the whole row is clickable) and `hint` goes under it, linked with `aria-describedby`. Native props and the ref go to the input; `className` styles the wrapper and `rowClassName` the row (e.g. `rounded-lg px-2 hover:bg-accent/5`). Put radios in a `<fieldset>` with a `<legend>` and one `name`, so the arrow keys move between them; a disabled fieldset dims its rows too. For a few short options shown as buttons, use `SegmentedControl`.

```tsx
<Checkbox label={copy.keepDetails} hint={copy.storedNote} checked={keep} onChange={(event) => setKeep(event.target.checked)} />

<fieldset>
  <legend className="eyebrow mb-2">{t.houseSystem}</legend>
  {systems.map((id) => (
    <Radio key={id} name="house-system" value={id} label={t.houseSystems[id]} checked={system === id} onChange={() => setSystem(id)} />
  ))}
</fieldset>
```

### Combobox

A text field with suggestions to pick from (the ARIA combobox pattern with a listbox). The app owns the text (`value`, `onValueChange`) and the suggestions (`options`, each `{ id, label, description? }`), so fetching, debouncing and caching stay in the app; `Combobox` handles the list and the keyboard. New suggestions (other ids) open the list with the first highlighted, once the field has focus. After an edit or a pick the current suggestions are stale: they stay hidden until other ids arrive, so clear them on edit and search again. Arrow keys move (the highlighted option scrolls into view), Enter or a click picks (`onSelect`), Escape closes only the list (not a dialog around it), Tab leaves without picking, and ArrowDown or Enter brings the same suggestions back. `onEnter` runs on Enter when there is no list, e.g. to search straight away; without it Enter submits the form. `loading` shows a spinner in the field and announces `loadingLabel`; `status` shows a message under it ("No places found") in a `role="status"` region; `confirmed` marks a picked value with an accent border and a check mark. Label it with a `<label htmlFor>`; other props and the ref go to the input. The list drops down inside the field's container, so in a scrolling container (a `Dialog`'s body) leave it room below.

```tsx
<label htmlFor="birth-place">{copy.birthPlace}</label>
<Combobox
  id="birth-place"
  value={text}
  onValueChange={(next) => {
    setText(next);
    setResults([]);
  }}
  options={results.map((place) => ({ id: place.id, label: place.name, description: place.region }))}
  onSelect={(option) => choose(option.id)}
  onEnter={searchNow}
  listLabel={copy.matchingPlaces}
  loading={searching}
  loadingLabel={copy.searching}
  status={message}
  confirmed={Boolean(chosen)}
/>
```

### SegmentedControl

A group of toggle buttons where one is selected: `role="group"` named by `label`, one `aria-pressed` button per option, each a Tab stop activated with Enter or Space. `appearance="segmented"` (default) joins equal-width options in one bar, for switching a view; `appearance="chips"` shows separate chips that wrap, for picking a type in a form (it posts nothing: add a hidden input with the value). `onChange` gets the value the reader picked. For tabs that show and hide panels (Veyra's sign-in/sign-up switch), keep a `tablist`.

```tsx
const [mode, setMode] = useState<"year" | "compare">("year");

<SegmentedControl
  label={t.compare.view}
  options={[
    { value: "year", label: t.compare.thisYear },
    { value: "compare", label: t.compare.against },
  ]}
  value={mode}
  onChange={setMode}
/>
```

### Alert

`Alert` shows an inline message: `tone="danger"` (default) for an error, in a `role="alert"` region, or `tone="info"` for a notice, in a `role="status"` region. The role is on the message only, so an `action` (a Retry `Button`) and the close button aren't read with it. `onDismiss` adds a close button and needs `dismissLabel` (its accessible name, e.g. `"Cerrar"`). To describe a field by the message, point its `aria-describedby` at `messageId`, which sits on the message alone (`id` goes on the wrapper). `appearance="box"` (default) draws a tinted border; `appearance="inline"` is the text colour only, for an error line under a form.

```tsx
<Alert action={<Button variant="ghost" size="sm" shape="pill" onClick={retry}>{t.retry}</Button>}>
  {t.loadFailed}
</Alert>
<Alert onDismiss={clearError} dismissLabel={t.dismiss}>{t.authError}</Alert>
```

Screen readers announce a live region when its content changes, so render `Alert` when the error happens, or keep it mounted with empty children (it then shows nothing) and set the message later. An `Alert` present from the first render is read as ordinary text.

### Toast

`ToastProvider` and `useToast()` show brief confirmations ("Password changed", "Saved to your journal"), one at a time, at the bottom of the screen. Put the provider once near the root (it's a Client Component) and call `toast()` from any Client Component below it. A new toast replaces the one showing. It goes after `duration` ms (5000 by default; per toast or per provider), but not while the pointer is over it or focus is in it. Escape inside it, or its close button, closes it, and focus goes back to where it was before it entered the toast. `action` puts a link or button next to the message.

```tsx
<ToastProvider label={t.notifications} dismissLabel={t.dismiss}>
  {children}
</ToastProvider>

const { toast } = useToast();
toast(t.passwordChanged);
toast(t.savedToJournal, { action: <Link href="/journal">{t.open}</Link> });
```

The message is announced through a polite `role="status"` region that is always mounted, so it is heard as it arrives. The toast area is a `section` named by `label`. It sits above the safe area on phones; lift it above a sticky bottom bar with `className` (e.g. `pb-20`). It rises in with `animate-toast-enter`, and only fades under reduced motion. Toasts are for confirmations only: an error goes next to what failed, in an `Alert`, because a toast leaves on its own. A modal `Dialog` makes the rest of the page inert, the toast area included, so close the dialog before calling `toast()`.

### LoadingState and Divider

`LoadingState` is a spinner with a visible `label` ("Calculating…") for a page or section that is loading; render it in place of the content. Screen readers only read a live region's changes, so the label is a `role="status"` region that mounts empty and gets its text just after, keeping its height meanwhile (the spinner is hidden from assistive tech). The label is on the page once. `size` sets the spinner (40px by default) and `className` the room around it (`py-16` by default).

`Divider` is a rule. With children it puts a short label in the middle, like the "or" between sign-in options; the label stays ordinary text, since a `separator` role would hide it from screen readers.

```tsx
{loading ? <LoadingState label={t.calculating} /> : <Chart data={data} />}
<Divider>{copy.orEmail}</Divider>
```

### ErrorState

The body of an error page, laid out like `NotFound`: `title` (the only `h1`), `message` in a `role="alert"` region, a retry `Button` (`retryLabel`, `onRetry`) and a link home (`homeHref`, `homeLabel`, `linkComponent`). `children` adds more links. It renders no landmark, and the retry itself stays in the app. Next's `reset` only re-renders on the client; to recover from a server error, pass `unstable_retry` where your Next version has it, or call `router.refresh()` before `reset()`:

````tsx
"use client";

export default function Error({ reset }: { reset: () => void }) {
  const { copy, href } = useLanguage();
  return (
    <main>
      <ErrorState
        title={copy.errorTitle}
        message={copy.pageError}
        retryLabel={copy.retryPage}
        onRetry={reset}
        homeHref={href("/")}
        homeLabel={copy.backHome}
        linkComponent={Link}
      />
    </main>
  );
}
```

### JsonLd

`JsonLd` writes structured data for search engines as an `application/ld+json` script. Every `<` in the JSON is escaped as `\u003c`, so a value that comes from user content (a journal title, a place name) can't close the tag. It is data, not script, so a nonce-based Content-Security-Policy doesn't need a nonce for it. `breadcrumbs()` builds a schema.org `BreadcrumbList` from `[name, absolute URL]` pairs, and throws on a relative URL.

```tsx
import { JsonLd, breadcrumbs } from "@josefinaestevez/ui";

<>
  <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: "Phase", url: siteUrl }} />
  <JsonLd data={breadcrumbs([["Home", `${siteUrl}/`], ["Glossary", `${siteUrl}/glossary`]])} />
</>
````

### Overriding styles

Every component merges its `className` with [tailwind-merge](https://github.com/dcastil/tailwind-merge), so a utility you pass replaces the conflicting base one: `<Card className="p-0">` drops the card's `p-5`, and `<Button className="px-4">` drops `px-6`. The same applies to a `className` passed to `buttonVariants`, `cardVariants` and `inputVariants`, and to `TextField`'s `inputClassName` and `TextAreaField`'s `textareaClassName`. Overrides are per breakpoint and state: `<Card className="p-0">` keeps `sm:p-6`, so pass `p-0 sm:p-0` to remove the padding at every size, and a text colour doesn't replace a `hover:` colour (pass `hover:` too). No `!` (important) modifier is needed. One exception: an active `NavLink` keeps its accent colour over a text colour in `className`; restyle it with `aria-[current=page]:` utilities.

`cn()` is the helper the components use (`clsx` plus tailwind-merge, configured for the colour and font roles and the theme animations). Use it in the apps to compose classes the same way. It only knows the library's theme: if an app defines its own non-colour tokens such as `--text-hero` or `--shadow-glow`, `cn` takes `text-hero` for a text colour (so it would drop the component's colour, not its size). For those, build an app helper with tailwind-merge's `extendTailwindMerge` and list the tokens under `text` / `shadow`.

```tsx
import { cn } from "@josefinaestevez/ui";

<div className={cn("rounded-md px-6 py-3", isCompact && "px-4")} />
```

## Development

Node 26 (`.nvmrc`; CI reads it too). No environment variables.

```sh
npm install
npm run storybook        # http://localhost:6006
npm test                 # unit tests: Vitest + Testing Library in jsdom
npm run test:coverage    # unit tests with v8 coverage; fails below the thresholds
npm run test:stories     # every story in Chromium with axe, plus real-keyboard tests
npm run test:visual:docker  # screenshot of every story compared with the baselines (needs Docker)
npm run lint
npm run format:check     # Prettier (npm run format to fix)
npm run typecheck
npm run build            # dist/ with .d.ts, "use client" preserved
npm run build-storybook
npm run check:package    # pack, publint, attw, then build fixtures/next-app against the tarball
```

Tests query by role and drive components with `user-event`, including the keyboard (Tab order, Enter and Space). `npm run test:coverage` writes a text summary and an HTML report to `coverage/`; the thresholds live in `vite.config.ts` (95% of lines, statements and functions, 90% of branches; stories, tests, `src/docs` and `src/test` are excluded). CI runs it, so a PR that drops coverage below them fails.

Storybook has a story per component plus an **Introduction/Tokens** page with the palette, typography and motion.

`npm run test:stories` runs every story as a test in headless Chromium (Storybook's Vitest addon, Vitest browser mode with Playwright) with the real theme and fonts. A story fails if it throws, if its `play` function fails, or if axe (the a11y addon) reports any violation, colour contrast included. The Storybook **Accessibility** panel shows the same results. The tests in `src/test/browser/` run in the same browser and press real keys (the keyboard flows of `Header`, `Disclosure` and `LanguageSwitcher`). The first run needs the browser: `npx playwright install chromium`. If a story has to break a rule, disable only that rule for that story (`parameters: { a11y: { config: { rules: [{ id: "…", enabled: false }] } } }`) with a comment linking the follow-up issue.

### Visual regression tests

`src/test/visual/stories.test.tsx` takes a screenshot of every story (the **Introduction/Tokens** pages included) with Vitest browser mode's `toMatchScreenshot` and compares it with a baseline in `src/test/visual/__screenshots__/`. No external service is involved: the baselines are PNGs in the repo. Stories render without their `play` function at a fixed 800×600 viewport (or the story's own viewport global, like Header's narrow screens), with every font face loaded and animations stopped (finite ones finished, infinite ones reset). Stories tagged `motion` (`Spinner`, `Dialog`, **Tokens/Motion**) also get a frame of their animations frozen half-way through (at most 300 ms in), once normally (`motion/`) and once with `prefers-reduced-motion: reduce` (`reduced-motion/`).

Fonts render differently on each OS, so the committed baselines are Linux renders made in the official Playwright Docker image, and CI's `visual` job runs in that same image. Any difference fails the PR.

- **Run them like CI** (macOS, Windows through WSL or Git Bash, Linux; needs Docker): `npm run test:visual:docker`. It always runs the `linux/amd64` image like CI's runners; Docker Desktop emulates it on Apple silicon (its screenshots match CI's pixel for pixel), while Docker Engine on an arm64 Linux host needs amd64 emulation (`binfmt`/QEMU). If your Docker screenshots ever differ from CI's, the `visual-baselines` artifact below is the reference. The image tag follows the `playwright` version in `package-lock.json`; when upgrading Playwright, update the `visual` job's image in `.github/workflows/ci.yml` too.
- **Run them natively**: `npm run test:visual`. On macOS this compares against `*-darwin.png` screenshots made on your first run (git-ignored), which is useful to check your own change before and after, not against the baselines. On Linux it compares against the real baselines but renders with your system's libraries, and a missing baseline is written with your host's rendering: don't commit those, regenerate with Docker.
- **Update the baselines after an intended change**, either way:
  - locally: `npm run test:visual:docker -- --update` (always the full set, so baselines of renamed or deleted stories are removed; if the run fails the old ones are put back), or
  - from CI: when the `visual` job fails, it uploads `visual-diffs` (reference, actual and diff image of each failed screenshot) and `visual-baselines` (every baseline regenerated). Check the diffs, then:
    ```sh
    find src/test/visual/__screenshots__ -name '*-linux.png' -delete
    gh run download <run-id> -n visual-baselines -D src/test/visual/__screenshots__
    ```
  Commit the changed PNGs in the PR. **Reviewers approve a visual change by reviewing those images in the PR diff** (GitHub shows a side-by-side, swipe and onion-skin view); CI stays red until they are committed.

A new story needs no extra code: its baseline is missing, so the `visual` job fails until you add it the same way. Tag a story (or a whole component's meta) with `tags: ["motion"]` to add the animation frames. A story's `play` function doesn't run here; to capture a state it would reach, set `parameters: { visual: { args: { … } } }` (rendered with those args) and, for content in the top layer like a modal, `page: true` (screenshot of the whole viewport). `Dialog` uses both to be captured open, backdrop included.

### Project structure

```
src/components/    one component per file, with its tests and stories next to it
src/styles/        theme.css (tokens, base styles) and fonts.css, copied to dist/
src/utils/         cn() and its tailwind-merge token list, small helpers
src/docs/          the Introduction/Tokens Storybook pages
src/test/          theme tests; browser/ (real keyboard) and visual/ (screenshots and baselines)
fixtures/next-app/ Next.js + Tailwind 4 app built against the packed package by check:package
scripts/           check-package.sh, visual-docker.sh
```

## Technical decisions

- **Injectable `linkComponent` instead of a Next.js dependency.** Links render through whatever component the app passes, and `linkProps` are typed from it, so `prefetch` type-checks with `next/link` while the package stays framework-free. The cost is a bit of generic typing in `Header`, `Footer` and `NavLink`.
- **Native elements before JavaScript.** `Dialog` is a `<dialog>` opened with `showModal()` (the browser handles inertness, the top layer and focus) and `Disclosure` is `<details>`/`<summary>` (works without JavaScript). The trade-off is browser-level quirks, documented above: Safari's and Firefox's (macOS) click focus, exclusive accordions only in current browsers.
- **Overrides that win.** Every `className` is merged with tailwind-merge, configured with the theme's tokens (`themeTokens` in `src/utils/cn.ts`), so apps override instead of fighting specificity. A test fails if a token in `theme.css` is missing from that list, since an unknown `text-*` token would be taken for a colour.
- **Every story is a test.** Stories run in Chromium with axe (any violation fails, unless that story disables the rule with a comment linking a follow-up issue), and each one is a screenshot compared with Linux baselines from the Playwright Docker image. Visual changes are reviewed as PNG diffs in the PR; the cost is Docker for local runs and baselines to commit.
- **Checked as the apps install it.** `check:package` builds a Next.js app against the packed tarball, so a lost `"use client"`, a missing entry point or type declaration, or theme utilities missing from the compiled CSS (an unscanned `dist/`) fail before a release.

## Releasing

Releases are automated with [Changesets](https://changesets.dev) and `.github/workflows/release.yml`:

1. In each PR that changes the package, run `npm run changeset`, pick patch, minor or major, and describe the change. Commit the generated file in `.changeset/`.
2. When changesets reach `main`, the Release workflow opens (or updates) a **Version Packages** PR that bumps the version in `package.json` and `package-lock.json` and writes `CHANGELOG.md`.
3. Merging that PR runs the workflow again: it publishes the new version to npm, tags it and creates a GitHub release.

Publishing uses npm [trusted publishing](https://docs.npmjs.com/trusted-publishers) from GitHub Actions, so no npm token is stored in the repo. Releases carry a provenance attestation, which links the package to this repo and the workflow run that built it (npm generates it for public repos with a matching `repository` in `package.json`). The trusted publisher is configured on npmjs.com under the package's settings (repository `josefinaestevez/ui`, workflow `release.yml`, no environment, only the `npm publish` permission). Opening the Version Packages PR needs **Settings → Actions → General → Workflow permissions → Allow GitHub Actions to create and approve pull requests** turned on.

The workflow uses `changesets/action` v2, which needs Changesets CLI v3: it reads the published packages from the `CHANGESETS_OUTPUT` file to push the `vX.Y.Z` tag and create the release, so a custom `publish-script` must pass that variable through to `changeset publish` (`npm run release` does).

The Version Packages PR is opened with the workflow's own token, so GitHub doesn't run CI on it; the Release workflow runs lint, typecheck, unit tests, story tests and `npm run check:package` before publishing instead, so a broken package is never published. They run in a separate read-only job, so the code they load never runs next to the publishing job's tokens.

Release runs on `main` share a concurrency group: one runs, one waits, and a newer push cancels the waiting one. So a run checks before versioning (opening or updating the Version Packages PR):

- **Main moved on:** if its commit is no longer the head of `main` and has pending changesets, it skips versioning with a warning, so it doesn't build the Version Packages PR from a stale tree; the run for the newer commit does it. If that run was cancelled or failed, re-run it; if the newer commit got no run (`[skip ci]`), start the Release workflow by hand (**Actions → Release → Run workflow**), which versions from the current head. (The head is read once, so a merge landing seconds before the action pushes can still slip through.)
- **Unpublished version:** if `package.json` holds a version that isn't on npm while changesets are pending, the run of that Version Packages merge was cancelled while waiting. The run skips versioning with a warning so nothing bumps past it. Re-run that Version Packages merge's release run: it publishes from the right commit, and the next push versions. (If that commit itself already had a new changeset, publish it by hand from that commit with `npm run release` and create the tag and GitHub release.)
- A run without pending changesets (the merge of a Version Packages PR) always publishes.

`npm run check:package` packs the package with `npm pack`, lints the tarball with [publint](https://publint.dev) and [Are the Types Wrong?](https://arethetypeswrong.github.io) (`--profile esm-only`, since the package is ESM-only and CommonJS `require` is not supported), then installs it into a temporary copy of `fixtures/next-app`, a minimal Next.js + Tailwind 4 app that imports the components, `theme.css` and `fonts.css`, and type-checks and builds it. It fails on a missing entry point, CSS file or type declaration, a lost `"use client"` directive, or if the theme utilities (a role colour, a deprecated `arcana-*` alias, `arcana-title`) are missing from the compiled CSS.

## Consistency

Veyra and Phase both depend on this package. Changes to tokens or component styles here are the way to change the shared look; avoid overriding them in an app, so the two stay identical.

## License

MIT © 2026 Josefina Estevez
