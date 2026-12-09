# Contributing

Thank you for your interest in `@mizchi/textlint-rule-preset-human`.

- Open a **bug report** (`.github/ISSUE_TEMPLATE/bug.yml`) for false positives, false negatives, or crashes — include the minimal sample text.
- Open a **feature request** (`.github/ISSUE_TEMPLATE/feature.yml`) before adding a new rule or preset so we can agree on the cleanup vs. diagnostics boundary.
- Open a **pull request** directly for targeted bug fixes, documentation updates, or regression tests.

## Setup

Node.js (24+) and pnpm (12+) are pinned in [mise.toml](mise.toml). Install [mise](https://mise.jdx.dev) so local checks match CI. From the repository root:

```sh
mise install
pnpm install --frozen-lockfile
pnpm hooks
pnpm check
pnpm secrets
```

`pnpm hooks` installs the `.githooks/pre-commit` hook, which runs `secretlint` on staged files via `lint-staged`.

### Running focused tests and regenerating styles

```sh
pnpm test:ja         # Japanese rule tests
pnpm test:en         # English rule tests
pnpm test:presets    # Preset integration tests via textlint CLI
pnpm test:generator  # Style generator (preset + jev-judge.json + SKILL.md)
pnpm run gen:styles  # Regenerate reference styles from generator/styles/*/style.json
```

If you edit any `generator/styles/*/style.json` or `generator/build-style.mjs`, run `pnpm run gen:styles` and commit the updated generated files alongside your change.

Never commit crawled third-party articles or private corpus files. Keep local corpora under `corpus/*/human-reference/` or `corpus/*/slop-samples/` (gitignored).

Use [Conventional Commits](https://www.conventionalcommits.org/), for example `fix: avoid flagging single negation contrast` or `feat: add flat-log rule option`.

## Release

1. Bump the version in `package.json` (`npm version <version> --no-git-tag-version`).
2. Generate `CHANGELOG.md` from a checkout with complete commit and tag history:
   ```sh
   GITHUB_TOKEN=$(gh auth token) pnpm changelog
   ```
   Review the generated section against the release diff.
3. Write `.github/releases/v<version>.md` from [.github/release-notes.md](.github/release-notes.md).
4. Commit, tag `v<version>`, and push the branch and tag:
   ```sh
   git commit -am "chore: release <version>"
   git tag v<version>
   git push origin main v<version>
   ```
   The [release workflow](.github/workflows/release.yml) verifies the tag, runs `pnpm check`, publishes to npm via OIDC Trusted Publishing, and creates the GitHub Release.

For the very first publish of `@mizchi/textlint-rule-preset-human`, publish `0.1.0` once locally (`npm publish --access public`) and register the workflow as a Trusted Publisher:

```sh
npm trust github @mizchi/textlint-rule-preset-human --repo mizchi/textlint-rule-preset-human --file release.yml --allow-publish
```

## Dependency updates

Install the Renovate GitHub App for this repository and protect `main` with a ruleset requiring pull requests, the `check` status check, and up-to-date branches. Renovate merges passing updates after a 7-day minimum release age (`renovate.json`); vulnerability alerts remain manual.
