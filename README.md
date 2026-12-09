# @mizchi/textlint-rule-preset-human

textlint rule presets and a 3-layer style generator for catching prose slop, uniform document structure, and flat event logs in Japanese and English technical writing.

[日本語版 README (README.ja.md)](README.ja.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

> **Design scope**: This package does not claim to classify "AI vs. human" authorship. Static lint only catches surface patterns and structural uniformity; optimizing a draft purely to clear numeric thresholds causes hollow laundering. CI-safe presets (`*-cleanup`) are kept separate from advisory review presets (`*-diagnostics`).

## Installation

Requires Node.js 24+ and `textlint >= 14`.

```sh
pnpm add -D textlint @mizchi/textlint-rule-preset-human
```

## Quick Start

Enable the default preset (`ja-cleanup`) in `.textlintrc.json` and run `textlint` on a Markdown file:

```json
{
  "rules": {
    "@mizchi/textlint-rule-preset-human": true
  }
}
```

Given a draft `draft.md`:

```markdown
本記事ではツールについて解説します。

いかがでしたでしょうか。
```

Run:

```sh
pnpm exec textlint draft.md
```

Expected output reports surface slop with line/column locations:

```text
draft.md
  1:1  error  Avoid progress-narration preambles ("本記事では〜解説します")  @mizchi/textlint-rule-preset-human/slop-progress-narration
  3:1  error  Avoid template closings ("いかがでしたでしょうか")             @mizchi/textlint-rule-preset-human/slop-template-closing
```

For `.textlintrc.json` subpath presets (e.g. `mizchi` or `pulp`):

```json
{
  "rules": {
    "@mizchi/preset-human/mizchi": true
  }
}
```

## Presets

| Export / Subpath | Target | Focus |
| --- | --- | --- |
| `@mizchi/textlint-rule-preset-human` (`./ja-cleanup`) | Japanese CI / autofix | Low-FP surface rules (progress narration, template closings, unanchored opinions, repeated clickbait rhetoric, clustered negation frames) |
| `./ja-diagnostics` | Japanese review / advisory | `ja-cleanup` plus paragraph shape, sentence-length CV, section-length CV, material density, and flat-log checks |
| `./pulp` (`./ja-pulp`) | Narratives, diaries & logs | Strict flat-log detection (4+ past-tense runs without thought) while permitting pulp hyperbole |
| `./mizchi` (`./ja-mizchi`) | Personal tech blog voice | Drops rules that false-positive on 1-sentence paragraphs and asymmetric section weights |
| `./en-cleanup` | English CI / autofix | Surface boilerplate, empty intensifiers, and corporate verb autofixes (`utilize` → `use`) |
| `./en-diagnostics` | English review / advisory | `en-cleanup` plus paragraph shape, sentence CV, voice metrics, and material density |

## Local Calibration & 3-Layer Style Generator

What counts as "good prose" vs. "slop" depends on the writer and publication. This repository ships no third-party article text; instead, bring your own local `good` and `bad` samples (ignored by git under `corpus/`, see [corpus/README.md](corpus/README.md)) and generate all three layers from a single `style.json`:

1. **Layer 1 — textlint preset** (`presets/ja-*.js`): deterministic surface lint.
2. **Layer 2 — Jev / `gemini-decision` rubric** (`generator/styles/<id>/jev-judge.json`): typed `score` / `noul` probabilistic judgment with quote locations.
3. **Layer 3 — Agent Skill & Prompt** (`generator/styles/<id>/SKILL.md`, `PROMPT.md`): reusable writing/revision instructions (`agentskills.io` frontmatter).

Committed reference styles:
- `generator/styles/mizchi/` — personal technical blog voice (polite-deadpan vs. terse plain-form registers).
- `generator/styles/pulp/` — pulp hyperbole & hubris/self-deprecation pendulum for narratives, experiment logs, and playlogs (live example: https://dcss-playlog.mizchi.workers.dev/).

```sh
# 1. Measure FP/TP against your local samples
node generator/profile.mjs --good corpus/ja/human-reference --bad corpus/ja/slop-samples --out generator/styles/my-style/profile.json

# 2. Generate preset, jev-judge.json, SKILL.md, and PROMPT.md
node generator/build-style.mjs generator/styles/my-style --write-preset
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development setup, local checks, and release steps.

## Reference projects

- [textlint](https://github.com/textlint/textlint) — pluggable natural-language linter and preset contract (`rules` + `rulesConfig`).
- [kuromojin](https://github.com/azu/kuromojin) — Japanese morphological tokenization used by Japanese surface and flat-log rules.
- [sentence-splitter](https://github.com/azu/sentence-splitter) — sentence boundary segmentation for rhythm and paragraph-shape metrics.
- [git-cliff](https://git-cliff.org) — Conventional Commits changelog generation with contributor attribution.

## License

[MIT](LICENSE)
