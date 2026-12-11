---
"@josefinaestevez/ui": minor
---

`package.json` declares `engines.node` `>=26`, the Node version CI and the apps use. npm warns when an app installs it on an older Node (yarn, and npm or pnpm with `engine-strict`, refuse), so this is a minor release; Veyra and Phase already run 26.
