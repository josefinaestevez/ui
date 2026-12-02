# Design system audit: Veyra vs Phase

Audited `veyra/src/app/globals.css`, `veyra/src/app/layout.tsx`, `veyra/src/components/ui/*`, `phase/app/globals.css`, `phase/app/layout.tsx` and `phase/components/*` (December 2026). Phase was built by copying Veyra's design, so most of the system comes from Veyra.

## Tokens (`globals.css`)

| Token | Veyra | Phase | Chosen |
| --- | --- | --- | --- |
| `--color-arcana-gold` | `#A78BFA` | same | same (renamed `--color-arcana-accent` in the library: the value is purple, not gold) |
| `--color-arcana-ink` | `#0D0D0F` | same | same |
| `--color-arcana-parchment` | `#F5ECD7` | same | same |
| `--color-arcana-mist` | `#A89F94` | same | same |
| `--font-serif` / `--font-sans` | `var(--font-cormorant)` / `var(--font-inter)` | same | same, plus a named-family fallback so the fonts also work without `next/font` |
| Radii, spacing | Tailwind defaults | Tailwind defaults | Tailwind defaults (no custom tokens exist yet) |
| Keyframes `card-enter`, `float-down`, `pulse-glow` | defined, used by `ReadingLoader` and `CardReveal` | absent | kept, and exposed as `animate-*` utilities |
| Base layer (`html, body` ink/parchment, smooth scroll) | yes | yes | yes, using the colour variables instead of hex literals; smooth scroll only when the user hasn't asked for reduced motion |
| Global `* { transition: … 150ms }` | no | yes | **dropped**: it animates every element on every state change, which costs performance and can fight component transitions. Components set their own `transition-colors`. |

Both apps use `@theme inline` for everything. The package uses plain `@theme` for colours and animations and keeps `@theme inline` for the font stacks. Tailwind 4 only emits a theme variable (for example `--animate-float-down`) when a utility in the app uses it, so apps should use the utilities rather than reading those variables directly. If an app ever needs them all emitted, the package can switch to `@theme static`.

## Fonts

Both apps load Cormorant Garamond (300–700) and Inter through `next/font/google` with the CSS variables `--font-cormorant` and `--font-inter`. The package keeps those variable names, so both apps can keep `next/font` unchanged. For Storybook and non-Next consumers the package ships `fonts.css` (self-hosted `@fontsource` packages).

## Components

| Component | Veyra | Phase | Chosen |
| --- | --- | --- | --- |
| Button | `cva` with `primary`/`ghost`/`danger` and `sm`/`md`/`lg` | none (the CTA is a styled `<Link>` with `rounded-full`) | Veyra's variants. Fixed a bug: every variant also set `px-6 py-3`, so `size` padding conflicted (`clsx` does not merge). Padding now lives only in `size`. Added Phase's `ring-offset` on focus, `forwardRef`, `type="button"` by default, `aria-busy` while loading. `buttonVariants` is exported so a link can look like a button. |
| Header / HeaderLayout / NavLink | fixed header coupled to `next/link`, `usePathname` and Supabase auth | none | Veyra's look, without app logic: brand slot, nav items, actions slot, injectable `linkComponent`, `aria-current` for the active item, opt-in `fixed`. `HeaderLayout` (a `pt-16` wrapper) is left to the apps. |
| LanguageSwitcher | bound to `LanguageContext`, no accessible names | none (English only) | Controlled (`languages`, `value`, `onChange`), labelled group, `aria-pressed`, full language names as accessible labels. |
| Footer | fixed, LanguageSwitcher + Feedback link | none | Children slot + links + optional "More by Josefina" list, opt-in `fixed`. |
| Spinner | SVG with `role="status"` | `LoadingSpinner`: CSS ring with a visible label | Veyra's SVG (scales with `size`, inherits `currentColor`), with a configurable `label`. |
| ReadingLoader | tarot-specific, uses translations | — | not included (app-specific copy); its keyframes are in the theme. |
| Cards / disclosure | — | `rounded-xl border-arcana-gold/15 bg-arcana-ink/80 p-5` cards and `<details>` disclosures | not included yet (see open decisions). |

## Open decisions

- Promote Phase's card and `<details>` disclosure patterns to `Card` and `Disclosure` once Veyra uses them too.
- Phase's CTA is a pill (`rounded-full`); Veyra's buttons are `rounded-md`. A `shape` variant would unify them.
- Whether Header and Footer should be `fixed` by default (Veyra) or in flow (Phase has neither).
