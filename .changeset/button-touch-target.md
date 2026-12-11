---
"@josefinaestevez/ui": minor
---

Every `Button` size, and `buttonVariants`, now has a 44px touch target (`min-h-11`) and a pointer cursor. `size: "sm"` grows from about 32px to 44px tall, so apps can drop their `min-h-11` and `cursor-pointer` overrides. To keep a smaller button (in running text, for example), pass `className="min-h-0"`.
