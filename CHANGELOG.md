# @josefinaestevez/ui

## 0.14.1

### Patch Changes

- 4ec325e: `LoadingState` shows its label once: the visible label is itself the status region (it mounts empty and gets the text a moment later), instead of a hidden copy next to it, so tests and find-in-page see one label.

## 0.14.0

### Minor Changes

- 1723c28: Add `Combobox`: a text field with suggestions to pick from (ARIA combobox with a listbox), with the keyboard handled and the searching left to the app.
- 1723c28: Add `LoadingState` (a spinner with a visible, announced label), `Divider` (a rule, optionally with a label such as "or"), and `Checkbox` and `Radio` (native inputs in a labelled 44px row with an optional hint).

## 0.13.0

### Minor Changes

- 580d358: Removes the names deprecated in 0.7.0 and renames the two text styles, so the package's public names are all by role (README, "Moving off the old names", has the renames and a one-line command):
  
  - The `arcana-ink`, `-parchment`, `-mist`, `-muted`, `-accent` and `-danger` colours (classes and `--color-arcana-*` variables) are gone: use `surface`, `text`, `text-secondary`, `text-muted`, `accent` and `danger`. Tailwind skips a class it doesn't know, so a missed one renders unstyled without a build error.
  - `font-serif` and `font-sans` no longer follow the theme (they are Tailwind's default stacks again): use `font-display` and `font-text`. The page's default font still follows `font-text`.
  - `arcana-title` is now `display-title`, and `arcana-eyebrow` is now `eyebrow`.

### Patch Changes

- 2b33e01: The deprecated `arcana-*` colours and `font-serif`/`font-sans` are now removed in 0.13.0 instead of 0.8.0, which shipped without removing them; they stay until Veyra uses the role names. Nothing changes in the CSS: only the deprecation notes in `theme.css` and the README.
- f8c6a7a: `Header`'s phone menu closes when the window widens until the menu button is hidden, so it follows an app's own `--breakpoint-sm` (or anything else that hides the button) instead of assuming 40rem. `NotFound` no longer renders an empty paragraph for an empty `message` or `code`, and `ErrorState`'s title uses the same `arcana-title` style as `NotFound`'s (no visual change). `Dialog`, `Alert` and `Toast` share one close button internally (no visual change).

## 0.12.0

### Minor Changes

- 8ed2477: `LanguageSwitcher` takes `variant="compact"`: a globe and the current language's code, opening the device's own list of languages (a native `<select>` named by `label`), for a footer that has to fit one line on a phone. `Footer` links are a step smaller (11px, `tracking-wider`), and on phones the footer's padding and gaps are 16px, so the compact switcher and three links fit one line at 375px.

## 0.11.0

### Minor Changes

- bc9156a: Add `ToastProvider` and `useToast()`: brief confirmations ("Password changed", "Saved to your journal"), one at a time at the bottom of the screen, announced through a polite status region, paused while hovered or focused, with an optional action and a close button. Adds the `animate-toast-enter` token (a fade under reduced motion).

## 0.10.0

### Minor Changes

- e0e14e5: `Header` takes `menuContent`: shown only in the phone menu (with `menuLabel`), after the links, for controls that wider screens keep in `actions`, such as an account section with the signed-in email, its links and a sign-out button. The app hides its own control in `actions` below `sm`, so a phone has one menu instead of two. With `menuContent` the menu button shows even without `items`, and when every item is `menuOnly` the nav is hidden from `sm` up instead of leaving an empty landmark.

## 0.9.0

### Minor Changes

- 4fd8923: `Disclosure`'s default `inline` variant is now a small accent toggle as wide as its text, with the chevron after the label (it was a full-width row with the chevron at the far end); `card` is unchanged. Use `inline` for toggles under a paragraph or in a list row and `card` for sections, so an app has one expand/collapse style of each kind.
  
  A `Button` (or `buttonVariants`) without a `shape` now takes its corners from the new `--radius-button` theme token (6px by default, as before), so an app sets its button shape once in its `@theme`, e.g. `--radius-button: 9999px` for pills. `shape="rounded"` and `shape="pill"` still override it, and the `rounded-button` utility gives other controls the same corners.
  
  `HeaderNavItem` takes `menuOnly`: the item shows only below `sm` (in the menu, with `menuLabel`), for links such as Glossary or Feedback that wider screens show in the footer.

## 0.8.0

### Minor Changes

- a1ced94: `Header` takes an optional `menuLabel` (e.g. `"Menu"`, `"Menú"`). With it, below `sm` the nav collapses behind a 44px menu button at the end of the brand row instead of taking its own sideways-scrolling row, so a phone header stays one row tall and four or more links (or long translated labels) aren't cut off. The button opens the links as a list under the row, sets `aria-expanded` and `aria-controls`, and Escape (focus returns to the button), a click outside the header or a chosen link closes it. From `sm` up nothing changes, and without `menuLabel` the header is as before. `Header` still renders in Server Components: only the button is a client component.

## 0.7.0

### Minor Changes

- 43cce99: Colours and fonts are named by role, so each app can theme the package under its own brand (README, "Theming an app"): `--color-surface`, `--color-text`, `--color-text-secondary`, `--color-text-muted`, `--color-accent` and `--color-danger`, and `--font-display` and `--font-text`. The defaults are unchanged (the arcana palette, Cormorant Garamond and Inter). Components and the `focus-ring`, `arcana-title` and `arcana-eyebrow` utilities now read the roles, so an app that redefines a role in its own `@theme` block after importing `theme.css` restyles them. The old names keep working, so no app code has to change unless the app redefines a deprecated variable in its own `@theme` (as Phase does for its palette): rename those definitions to the roles, or the components go back to the default palette. `--color-arcana-ink`, `-parchment`, `-mist`, `-muted`, `-accent` and `-danger` are deprecated aliases of `surface`, `text`, `text-secondary`, `text-muted`, `accent` and `danger` (and follow an app's overrides), and `font-serif` and `font-sans` follow `font-display` and `font-text`. The page's default font now follows `font-text`. `cn()` knows the new names. The aliases will be removed in 0.8.0; rename them in each app before upgrading to it (README, "Moving off the deprecated names", has the renames and a one-line command).

## 0.6.0

### Minor Changes

- 80f07a5: New `Alert` for inline messages: `tone="danger"` (`role="alert"`) or `tone="info"` (`role="status"`), with an optional `action` (e.g. Retry) and a close button (`onDismiss` with a required `dismissLabel`). `appearance="inline"` drops the box for an error line under a form. Tokens only, so it replaces hand-styled error paragraphs and notices in the apps.
- d592e1f: `Button` and `buttonVariants` have a `variant: "link"` for buttons that read as text links: no border, background or padding, underlined on hover, with the shared focus ring and a 44px touch target (`min-h-11 min-w-11`). Inside a sentence, pass `className="min-h-0 min-w-0 underline"`. Its colour comes from the new `tone` prop (`accent`, the default, `muted` or `danger`); the other variants ignore `tone`.
- d592e1f: Every `Button` size, and `buttonVariants`, now has a 44px touch target (`min-h-11`) and a pointer cursor. `size: "sm"` grows from about 32px to 44px tall, so apps can drop their `min-h-11` and `cursor-pointer` overrides. To keep a shorter button, pass `className="min-h-0"`.
- d473b6d: New `ConfirmDialog` on `Dialog`: `title`, `body`, `confirmLabel`, `cancelLabel`, `onConfirm`, `onCancel` and `tone` (`danger` default, or `primary`). Focus starts on Cancel. While `busy`, the confirm button shows a spinner and Cancel, Escape and the backdrop do nothing, so the parent closes it when the action ends.
- abdbe83: `package.json` declares `engines.node` `>=26`, the Node version in `.nvmrc` and the one Veyra and Phase run. On an older Node, npm warns when an app installs it, and Yarn 1, or npm and pnpm with `engine-strict`, refuse, so this is a minor release.
- 80f07a5: New `ErrorState`, the body of an error page laid out like `NotFound`: a heading, the message in a `role="alert"` region, a retry button (`retryLabel`, `onRetry`) and a link home (`homeHref`, `homeLabel`, `linkComponent`), with `children` for more links. The retry logic stays in the app.
- b24f47a: New `JsonLd` for structured data: an `application/ld+json` script with `<` escaped, so values can't close the tag. No client code, so it renders in Server Components. `breadcrumbs()` builds a schema.org `BreadcrumbList` from `[name, absolute URL]` pairs and throws on a relative URL.
- e64a60b: New `SegmentedControl`: a named `role="group"` of `aria-pressed` toggle buttons with one selected, for switching a view (`appearance="segmented"`, the default) or picking a type in a form (`appearance="chips"`). Each option is a Tab stop with a 44px touch target and the shared focus ring.
- e64a60b: New `TextAreaField`: `TextField`'s contract (`label`, `hideLabel`, `hint`, `error`, ref, `aria-describedby` wiring) for a `<textarea>`, styled with `inputVariants` plus `rounded-xl p-4 leading-relaxed`. With `maxLength` and `showCount` it shows a character count, read with the field rather than on every keystroke; `countFormat` (`"{count} de {max}"`) translates it.
- d592e1f: `theme.css` adds two text utilities for any element: `arcana-title` (`font-serif text-3xl text-arcana-parchment`) for page and section titles and `arcana-eyebrow` (`font-sans text-xs font-medium uppercase tracking-widest text-arcana-accent`) for the small labels above them. A size, colour or weight utility next to them overrides that part, e.g. `arcana-title sm:text-4xl` or `arcana-eyebrow text-arcana-muted`.

## 0.5.0

### Minor Changes

- 59bc029: `Footer` links accept `linkProps`, passed to the link component and typed from `linkComponent`, as `Header` items do (e.g. `{ prefetch: false }` for `next/link`). `Footer` and `FooterLink` are now generic over the link component. `Header` and `Footer` no longer warn when two links share an `href`. `NavLink` always sets `aria-current="page"` on the active link, even if its props pass another value.

### Patch Changes

- d193c6f: The npm page links to the hosted Storybook (`homepage`).

## 0.4.0

### Minor Changes

- 8c834df: New `NotFound` component (#39): presentational content for an app's 404 page. Props `title`, `message`, `code` (default `404`, decorative), `homeHref` (default `/`), `homeLabel`, `linkComponent` and `children` for extra links. Renders a single `h1` and the home link styled with `buttonVariants`; no `main`, so the app layout keeps the one landmark. Renders in Server Components.

## 0.3.0

### Minor Changes

- c608d31: Add `TextField`: a labelled text input with an optional hint and error, both linked with `aria-describedby` (the error also sets `aria-invalid`), a required indicator, `hideLabel` for a visually hidden label, native input props and a ref to the input. Renders in Server Components. `inputVariants` styles inputs `TextField` doesn't render (a combobox, a `select`); its border meets 3:1 non-text contrast and turns red with `aria-invalid`.
- e919f86: New `Dialog` component (#18): a modal dialog on native `<dialog>` with `showModal()`. Controlled with `open` and `onOpenChange`; labelled by its `title` (`aria-labelledby`) and optional `description` (`aria-describedby`); closes on Escape, its close button (`closeLabel`, `showCloseButton`), a backdrop click (`closeOnBackdropClick`) or a `<form method="dialog">`; returns focus to the trigger, also when it is unmounted while open. `theme.css` adds the `animate-dialog-enter` utility (a fade under reduced motion) and stops the page from scrolling while a `Dialog` is open.
- c66c944: **Breaking:** remove the "More by Josefina" list from `Footer`: the `MORE_BY_JOSEFINA` export and the `moreBy` and `moreByLabel` props are gone. Neither Veyra nor Phase used them. (Released as a minor because the package is below 1.0.)
  
  **For app maintainers:** if an app imports `MORE_BY_JOSEFINA` or passes `moreBy` or `moreByLabel` to `Footer`, remove them; TypeScript reports both after upgrading. To keep such a list, render it in the `Footer`'s children as a labelled `<nav>` with plain `<a>` elements (`links` go through `linkComponent`, which may not handle external URLs).

## 0.2.0

### Minor Changes

- d30885e: Accessibility defaults (#16):
  
  - `LanguageSwitcher`: buttons no longer use `aria-label`; the accessible name is the visible code followed by the language name in visually hidden text ("EN English"), fixing axe `label-content-name-mismatch`. Apps or tests that query the buttons by the full name only (e.g. `{ name: "English" }`) must update to `"EN English"`.
  - Reduced motion by default: under `prefers-reduced-motion: reduce`, elements with `animate-float-down` (the floating particles) are hidden, `animate-pulse-glow` stops, `animate-card-enter` fades in without moving, and `Spinner` pulses instead of rotating. Apps can drop their own `motion-reduce:animate-none` on these utilities.
  - New `focus-ring` utility in `theme.css`, used by every interactive component (now including the `Header` brand link). Apps can use it on their own links and controls. The ring is now the same everywhere: full accent with an ink offset (it was a softer `/60` ring without offset on nav, footer and language links).
  - `Button` with `aria-disabled` (without `isLoading`) now blocks clicks, keyboard activation and form submission while staying focusable. `Button` is now marked `"use client"` so it can attach that handler, and still renders from Server Components (including `<Button type="submit" aria-disabled>`); `buttonVariants` moved to its own module without the directive, so it stays callable from Server Components, with the same import from `@josefinaestevez/ui`. `Spinner` adds `motion-reduce:animate-pulse`; a plain `animate-*` className still replaces the spin, and a `motion-reduce:` one replaces the pulse. Only the click and submit are cancelled; other handlers passed to an `aria-disabled` Button (e.g. `onKeyDown`) still run.
  - `LanguageSwitcher` buttons are spaced with `gap-2` (was `gap-1`) and the Header nav list padding is `p-1` (was `p-0.5`), so the focus ring isn't covered or clipped. When a language `name` starts with its `label` (e.g. "English" / "English (US)"), the name isn't repeated.
- d6f35c6: A `className` now overrides the component's conflicting base classes. Components merge classes with tailwind-merge instead of only concatenating them, so `<Card className="p-0">` removes `p-5` and `<Button className="px-4">` removes `px-6`. The same applies to a `className` passed to `buttonVariants` and `cardVariants`. A new `cn()` helper (`clsx` + tailwind-merge, configured for the `arcana-*` colours and theme animations) is exported for apps to compose classes the same way.
  
  **For app maintainers:** overrides that used to do nothing will now apply, so check the app visually after upgrading. Overrides are per breakpoint (`p-0` does not remove `sm:p-6`; use `p-0 sm:p-0`). Workarounds such as `!` modifiers (`p-3!`) or `size={null}` can be replaced by a plain `className`.
- fb195ba: Add `arcana-muted` (`#8f877e`) and `arcana-danger` (`#f87171`) colour tokens, both WCAG AA on ink and card surfaces. Use `text-arcana-muted` instead of fading `mist` with opacity. `Button`'s `danger` variant now uses `arcana-danger` instead of hard-coded Tailwind reds; its border and hover tint move from `red-500` to the token's `red-400` shade, so they are slightly lighter. `NavLink`, `LanguageSwitcher` and `Footer` use `arcana-muted` for their inactive text (previously `mist/80`, a near-identical shade).
- 4898a70: `Header` fits phones: below the `sm` breakpoint the brand and actions share the first row and the nav gets its own full-width row under them, with tighter padding and gaps. Nav labels no longer wrap, and three items plus an action fit at 320px without horizontal page scroll (the nav scrolls sideways only as a last resort, for very long labels). The actions are wrapped in a non-shrinking container.
  
  Touch targets are now at least 44px tall: `NavLink`, `Footer` links, `LanguageSwitcher` buttons (also 44px wide) and `Disclosure` summaries. In `Disclosure variant="card"` the padding moved from `<details>` to the summary and the content, so the whole summary row toggles it.
  
  **For app maintainers:** with nav items, the header is about 105px tall below `sm` (61px from `sm` up; 57px without nav items). If the brand and actions together are wider than the phone's first row (about 288px at 320px), the actions wrap too and the header grows; keep phone actions compact. A `fixed` header needs a matching content offset on small screens, e.g. `pt-28 sm:pt-16`. Overrides that targeted the Header's internals (like Veyra's `max-sm:[&>div]:gap-3 max-sm:[&_ul]:gap-3`) are no longer needed; remove them. Other things to check after upgrading:
  
  - The Header's spacing now has `sm:` values (`px-4 sm:px-6`, `gap-x-3 sm:gap-x-6`), so an unprefixed override such as `className="px-8"` only applies below `sm`; pass both (`px-8 sm:px-8`). The brand is pushed left with `mr-auto` instead of `justify-between`, so a `justify-*` override on the Header no longer moves it, and a `[&>div]` selector now targets the actions container.
  - `Footer` padding changed from `py-4` to `py-2`: a one-row footer grows from about 49px to 60px (its content row is at least 44px tall), and when it wraps on phones each row is 44px tall (no extra row gap). Check content offsets for a `fixed` footer.
  - `Disclosure variant="card"`'s padding is no longer on `<details>`, so a padding `className` (e.g. `p-3`) adds to the inner `px-5 py-4` instead of replacing it. Inline disclosures are a little taller (44px summary).

## 0.1.0

### Minor Changes

- 4f732ac: Add `Card` (with `cardVariants`) and `Disclosure`, and a `shape` variant on `Button` and `buttonVariants` (`"rounded"` by default, `"pill"` for fully rounded). Both new components render in Server Components; `Disclosure` is built on native `<details>`/`<summary>` and works without JavaScript.
- 3f5bc70: Initial release: theme tokens, fonts, Button, Header, NavLink, LanguageSwitcher, Footer and Spinner.

  The accent colour token is `arcana-accent`. Apps migrating from their own `arcana-gold` token must rename those utilities (see the README).
