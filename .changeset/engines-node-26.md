---
"@josefinaestevez/ui": minor
---

`package.json` declares `engines.node` `>=26`, the Node version in `.nvmrc` and the one Veyra and Phase run. On an older Node, npm warns when an app installs it, and Yarn 1, or npm and pnpm with `engine-strict`, refuse, so this is a minor release.
