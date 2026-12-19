---
"@josefinaestevez/ui": patch
---

`LoadingState` shows its label once: the visible label is itself the status region (it mounts empty and gets the text a moment later), instead of a hidden copy next to it, so tests and find-in-page see one label.
