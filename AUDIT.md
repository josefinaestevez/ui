# Design system audit: Veyra vs Phase

Audited `veyra/src/app/globals.css`, `veyra/src/app/layout.tsx`, `veyra/src/components/ui/*`, `phase/app/globals.css`, `phase/app/layout.tsx` and `phase/components/*` (December 2026). Phase was built by copying Veyra's design, so most of the system comes from Veyra.

## Tokens (`globals.css`)

| Token | Veyra | Phase | Chosen |
| --- | --- | --- | --- |
| `--color-arcana-gold` | `#A78BFA` | same | same (renamed `--color-arcana-accent` in the library: the value is purple, not gold) |
| `--color-arcana-ink` | `#0D0D0F` | same | same |
| `--color-arcana-parchment` | `#F5ECD7` | same | same |
| `--color-arcana-mist` | `#A89F94` | same | same |
| `--color-arcana-muted` | none: `text-arcana-mist/50`–`/60` | none: `text-arcana-mist/50` | **new**, `#8f877e` (mist darkened 15%). The faded mist fails AA (see [Contrast](#contrast)). |
| `--color-arcana-danger` | none: `red-400` text, `red-500` border and hover in `Button` | none | **new**, `#f87171` (the same red as Veyra's `red-400` text), so `Button` no longer hard-codes Tailwind reds |
| `--font-serif` / `--font-sans` | `var(--font-cormorant)` / `var(--font-inter)` | same | same, plus a named-family fallback so the fonts also work without `next/font` |
| Radii, spacing | Tailwind defaults | Tailwind defaults | Tailwind defaults (no custom tokens exist yet) |
| Keyframes `card-enter`, `float-down`, `pulse-glow` | defined, used by `ReadingLoader` and `CardReveal` | absent | kept, and exposed as `animate-*` utilities |
| Base layer (`html, body` ink/parchment, smooth scroll) | yes | yes | yes, using the colour variables instead of hex literals; smooth scroll only when the user hasn't asked for reduced motion |
| Global `* { transition: … 150ms }` | no | yes | **dropped**: it animates every element on every state change, which costs performance and can fight component transitions. Components set their own `transition-colors`. |

Both apps use `@theme inline` for everything. The package uses plain `@theme` for colours and animations and keeps `@theme inline` for the font stacks. Tailwind 4 only emits a theme variable (for example `--animate-float-down`) when a utility in the app uses it, so apps should use the utilities rather than reading those variables directly. If an app ever needs them all emitted, the package can switch to `@theme static`.

## Contrast

WCAG 2.x contrast ratios of the text tokens, computed from relative luminance (`src/test/theme-contrast.test.ts` checks that every text token stays at 4.5:1 or more). Surfaces: the ink page (also Card `default` and `muted`, Header and Footer, which are ink at reduced opacity over ink), `accent/5` (Card `accent`), `accent/10` (ghost Button hover) and `danger/10` (danger Button hover), each composited over ink.

| Text | ink | accent/5 | accent/10 | danger/10 | AA (4.5:1) |
| --- | --- | --- | --- | --- | --- |
| `arcana-parchment` `#f5ecd7` | 16.51 | 15.66 | 14.56 | 14.70 | pass |
| `arcana-accent` `#a78bfa` | 7.13 | 6.76 | 6.29 | 6.35 | pass |
| `arcana-mist` `#a89f94` | 7.44 | 7.06 | 6.57 | 6.63 | pass |
| `arcana-muted` `#8f877e` | 5.49 | 5.20 | 4.84 | 4.88 | pass |
| `arcana-danger` `#f87171` | 7.02 | 6.65 | 6.19 | 6.25 | pass |
| `arcana-mist/80` (before, components) | 5.12 | 4.94 | 4.66 | — | pass, replaced by `arcana-muted` |
| `arcana-mist/60` (before, token story) | 3.37 | 3.31 | 3.22 | — | **fail** |
| `arcana-mist/50` (apps) | 2.68 | 2.68 | 2.65 | — | **fail** |
| `arcana-accent/70` (before, token story eyebrows) | 4.01 | 3.91 | 3.76 | — | **fail**, now full `arcana-accent` |

Use `arcana-muted` for de-emphasised text instead of fading `mist` (or `accent`) with an opacity modifier: opacity makes the result depend on the surface and drops below AA quickly. Opacity is still fine for borders, backgrounds and decorative glyphs that are hidden from assistive tech.

## Fonts

Both apps load Cormorant Garamond (300–700) and Inter through `next/font/google` with the CSS variables `--font-cormorant` and `--font-inter`. The package keeps those variable names, so both apps can keep `next/font` unchanged. For Storybook and non-Next consumers the package ships `fonts.css` (self-hosted `@fontsource` packages).

## Components

| Component | Veyra | Phase | Chosen |
| --- | --- | --- | --- |
| Button | `cva` with `primary`/`ghost`/`danger` and `sm`/`md`/`lg`, `rounded-md` | none: pill CTAs hand-styled with `rounded-full` (`px-8 py-3.5` on the landing page, `px-6 py-2.5` for "Try again", full-width `py-3` in the birth form) | Veyra's variants. Fixed a bug: every variant also set `px-6 py-3`, so `size` padding conflicted (`clsx` does not merge). Padding now lives only in `size`. Added Phase's `ring-offset` on focus, `forwardRef`, `type="button"` by default, `aria-busy` while loading. `buttonVariants` is exported so a link can look like a button. A `shape` variant (`rounded` default, `pill`) covers Phase's pills; it changes only the radius, and Phase's paddings are close to `md`. |
| Header / HeaderLayout / NavLink | fixed header coupled to `next/link`, `usePathname` and Supabase auth | none | Veyra's look, without app logic: brand slot, nav items, actions slot, injectable `linkComponent`, `aria-current` for the active item, opt-in `fixed`. `HeaderLayout` (a `pt-16` wrapper) is left to the apps. |
| LanguageSwitcher | bound to `LanguageContext`, no accessible names | none (English only) | Controlled (`languages`, `value`, `onChange`), labelled group, `aria-pressed`, accessible names that start with the visible code and add the full language name ("EN English"). |
| Footer | fixed, LanguageSwitcher + Feedback link | none | Children slot + links, opt-in `fixed`. (An optional "More by Josefina" list was removed in 0.3.0: neither app used it.) |
| Spinner | SVG with `role="status"` | `LoadingSpinner`: CSS ring with a visible label | Veyra's SVG (scales with `size`, inherits `currentColor`), with a configurable `label`. |
| ReadingLoader | tarot-specific, uses translations | — | not included (app-specific copy); its keyframes are in the theme. |
| Card | `rounded-xl border border-arcana-gold/10–15 p-5` panels (journal entries, intention options), often an uppercase eyebrow plus a serif title | `rounded-xl border-arcana-gold/15 bg-arcana-ink/80 p-5 sm:p-6` (`TransitCard`, summary loading state), a fainter `border-…/10 bg-arcana-ink/40` panel (natal positions) and a tinted `border-…/25 bg-arcana-gold/5` summary, with eyebrow and title | `Card` with `default`/`muted`/`accent` variants and Phase's padding, optional `eyebrow` and `title` (`headingLevel`), `as` for `div`/`section`/`article`/`li`. A titled `section`/`article` is labelled by its title. `cardVariants` is exported for link cards like Veyra's journal entries. The eyebrow uses the full accent colour: the apps' `/40`–`/70` fail AA contrast on ink. |
| Dialog | sign-in window: a fixed `div` overlay (`bg-arcana-ink/80 backdrop-blur-sm`, `rounded-2xl` panel, `p-8`), closes on overlay click; no dialog role, no Escape, focus stays behind it, an unlabelled `×` close button | native `<dialog>` with `showModal()` twice: the sign-in window (labelled, backdrop click, labelled close button) and a "save before leaving?" confirmation (labelled and described, Escape cancels, own Cancel button) | `Dialog` on `<dialog>` + `showModal()`, controlled with `open`/`onOpenChange`, labelled by its title and described by an optional description, Escape and backdrop click (opt-out) close it, a labelled close button (opt-out), focus restored to the trigger even when unmounted while open. Veyra's look (blurred ink backdrop, `rounded-2xl` panel with an accent border). The page doesn't scroll while it's open, and it fades in under reduced motion. |
| Disclosure | none (card descriptions are always shown) | native `<details>`: `HowToRead` (card surface) and the glossary in each `TransitCard` (inline) | `Disclosure` on `<details>`/`<summary>`: works without JS and in Server Components, `inline`/`card` variants, `defaultOpen`, `name` for exclusive accordions, a ring focus style and a chevron that rotates only with motion allowed. Phase's summary text (`text-arcana-mist/50`) is raised to `parchment/80` for contrast. |
| TextField | sign-in modal: unlabelled inputs (placeholder only), `bg-white/5 border-arcana-gold/20 rounded-xl py-2.5 text-sm`, error as `red-400/80` text not linked to the field | birth form and profile fields: `rounded-lg border-arcana-gold/20 bg-arcana-ink px-4 py-3`, label `text-sm text-arcana-mist`, error `text-rose-300` linked with `aria-describedby`, "(optional)" in the label; the sign-in menu uses Veyra's style with `sr-only` labels | Phase's field (`rounded-lg`, `px-4 py-3`, visible label, linked error) as `TextField`, with `hint` and `error` both linked, `aria-invalid`, a required asterisk, `min-h-11` and 16px text. The border is raised from `accent/20` (1.34:1 on ink) to `accent/60` (3.24:1) for WCAG 1.4.11 non-text contrast; placeholders from `mist/30` (1.69:1) to `arcana-muted`; error text and border use `arcana-danger`. `inputVariants` is exported for the combobox and `select`s. |

## Since the audit

The tables above describe the apps before they adopted the package. Both now import `theme.css` in `globals.css` and use the package's `Header`, `Footer`, `LanguageSwitcher`, `Button`, `Card` and `Disclosure` (Veyra also `NavLink`; Phase also `Spinner`). Both are on `0.1.0` (December 2026); `0.2.0` added `cn()`, the `arcana-muted` and `arcana-danger` tokens, the `focus-ring` utility, reduced-motion defaults and the responsive `Header`. The README's "Migrating an app" section lists what each app has to change when upgrading.

## Decided

- Header and Footer are in flow by default, with an opt-in `fixed`. Veyra passes `fixed` to the Header (with its own `pt-16` `HeaderLayout`) and makes the Footer sticky from `sm` up with a `className`; Phase keeps both in flow.
- `TextField` keeps the `accent/60` border (3:1 non-text contrast) instead of the apps' `accent/20`. Its label is visible by default; `hideLabel` hides it visually (still in the DOM and linked) for compact forms like Phase's sign-in menu, where the design gives the context.

## Open decisions

- Whether the package should provide the content offset for a `fixed` Header (a `HeaderLayout`, or a documented utility). Since 0.2.0 the Header's height depends on the breakpoint and on whether it has nav items (about 105px below `sm` with items, 61px from `sm` up), so each app has to keep its offset in sync by hand.
- Whether `Footer` should offer `sticky` alongside `fixed`, since Veyra builds it with `sm:sticky sm:bottom-0`.
- Both apps still fade `mist` and `accent` text with opacity (`/40`–`/80`), which fails AA; they should move to `arcana-muted` and full `arcana-accent` when they upgrade. Phase also still sets the global `* { transition }` this audit dropped.
- Whether to host Storybook. The repo is private and has no GitHub Pages site (Pages on a private repo needs a paid plan), so the README shows a screenshot instead.
