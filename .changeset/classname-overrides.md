---
"@josefinaestevez/ui": minor
---

A `className` now overrides the component's conflicting base classes. Components merge classes with tailwind-merge instead of only concatenating them, so `<Card className="p-0">` removes `p-5` and `<Button className="px-4">` removes `px-6`. The same applies to a `className` passed to `buttonVariants` and `cardVariants`. A new `cn()` helper (`clsx` + tailwind-merge, configured for the `arcana-*` colours and theme animations) is exported for apps to compose classes the same way.

**For app maintainers:** overrides that used to do nothing will now apply, so check the app visually after upgrading. Overrides are per breakpoint (`p-0` does not remove `sm:p-6`; use `p-0 sm:p-0`). Workarounds such as `!` modifiers (`p-3!`) or `size={null}` can be replaced by a plain `className`.
