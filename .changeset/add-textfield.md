---
"@josefinaestevez/ui": minor
---

Add `TextField`: a labelled text input with an optional hint and error, both linked with `aria-describedby` (the error also sets `aria-invalid`), a required indicator, `hideLabel` for a visually hidden label, native input props and a ref to the input. Renders in Server Components. `inputVariants` styles inputs `TextField` doesn't render (a combobox, a `select`); its border meets 3:1 non-text contrast and turns red with `aria-invalid`.
