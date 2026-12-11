---
"@josefinaestevez/ui": minor
---

New `ConfirmDialog` on `Dialog`: `title`, `body`, `confirmLabel`, `cancelLabel`, `onConfirm`, `onCancel` and `tone` (`danger` default, or `primary`). Focus starts on Cancel. While `busy`, the confirm button shows a spinner and Cancel, Escape and the backdrop do nothing, so the parent closes it when the action ends.
