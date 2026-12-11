## What and why

<!-- One or two sentences. The PR title becomes the squash commit title, so write it as a conventional commit (`feat:`, `fix:`, `chore:`, ...). -->

## Checks

- [ ] CI passes (`lint`, `format:check`, `typecheck`, `build`, `test`)
- [ ] Changeset added if the package changes (`npm run changeset`)
- [ ] Visual baselines regenerated and committed if something looks different (`npm run test:visual:docker -- --update`)
- [ ] Docs updated if behaviour changed
- [ ] `/code-review high` run on this PR and its findings fixed before marking it ready

Closes #
