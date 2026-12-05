---
"@josefinaestevez/ui": minor
---

New `Dialog` component (#18): a modal dialog on native `<dialog>` with `showModal()`. Controlled with `open` and `onOpenChange`; labelled by its `title` (`aria-labelledby`) and optional `description` (`aria-describedby`); closes on Escape, its close button (`closeLabel`, `showCloseButton`), a backdrop click (`closeOnBackdropClick`) or a `<form method="dialog">`; returns focus to the trigger, also when it is unmounted while open. `theme.css` adds the `animate-dialog-enter` utility (a fade under reduced motion) and stops the page from scrolling while a `Dialog` is open.
