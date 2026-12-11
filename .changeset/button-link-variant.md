---
"@josefinaestevez/ui": minor
---

`Button` and `buttonVariants` have a `variant: "link"` for buttons that read as text links: no border, background or padding, underlined on hover, with the shared focus ring and a 44px touch target (`min-h-11 min-w-11`). Inside a sentence, pass `className="min-h-0 min-w-0 underline"`. Its colour comes from the new `tone` prop (`accent`, the default, `muted` or `danger`); the other variants ignore `tone`.
