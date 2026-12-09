# @mizchi/textlint-rule-preset-human (日本語)

日本語・英語の技術記事や体験記から、**避けたい文体パターン（定型的な進行実況、煽りレトリック、過剰な対比否定、均一な段落・セクション構造、思考の抜けた出来事ログ）** を検出するための textlint ルール＆プリセット集です。

[English README (source of truth)](README.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

> **設計方針**: このパッケージは「AI 生成か人間執筆か」を断定する判定器ではありません。静的 lint で扱えるのはあくまで文体や構造の表層であり、数値目標にして書き直させると中身のない laundering を誘発します。そのため、用途に応じて **CI 向けの低偽陽性 preset (`cleanup`)** と **レビュー向けの傾向可視化 preset (`diagnostics`)** を分離しています。

## インストール

```sh
pnpm add -D textlint @mizchi/textlint-rule-preset-human
```

`.textlintrc.json` に追加して実行します：

```json
{
  "rules": {
    "@mizchi/textlint-rule-preset-human": true
  }
}
```

```sh
pnpm exec textlint draft.md
```

## Presets

| Export / Subpath | 用途 | 特徴 |
| --- | --- | --- |
| `@mizchi/textlint-rule-preset-human` (`./ja-cleanup`) | 日本語 CI / autofix | 低偽陽性ルールのみ（進行実況、定型締め、根拠なき一人称、煽りレトリック反復、過剰否定クラスタ等） |
| `./ja-diagnostics` | 日本語レビュー / advisory | `ja-cleanup` に加え、段落形状・文長 CV・セクション長 CV・材料密度・平坦ログ検出を含む |
| `./pulp-playlog` (`./ja-playlog-pulp`) | 体験記・プレイ日記向け | 平坦ログ（タ止め 4 連続以上・思考不足）を厳格に弾きつつ、意図的な誇張・口語・断定ドライブを許容 |
| `./mizchi` (`./ja-mizchi`) | 個人ブログ文体向け | 1 文段落・セクション重心偏り・装飾なしスタイル向けに誤爆ルールを除外した構成 |
| `./en-cleanup` | 英語 CI / autofix | 英語の表層定型・空虚表現・corporate verbs の掃除向け |
| `./en-diagnostics` | 英語レビュー / advisory | 英語の段落形状・文長・voice 指標・材料密度を含む |

## 自分の基準でキャリブレーションする

何が「良い文章」で何が「避けたい slop」かは、媒体や書き手によって異なります。このリポジトリには第三者の本文データは含めず、手元で計測・監査するためのスクリプトだけを用意しています。

1. **参照コーパス（良い文章）**: 公開記事の URL などから手元で取得し、`corpus/ja/human-reference/`（`.gitignore` 済み）に置く。
2. **避けたいサンプル（slop）**: あなたが「こういう文章は避けたい」と思うサンプルを `corpus/ja/slop-samples/`（`.gitignore` 済み）に置く。
3. **計測と偽陽性監査**:

```sh
# 連続メトリクス込みで計測
SLOP_METRICS=1 pnpm exec textlint -c .textlintrc.ja.json --rulesdir rules/ja -f json 'corpus/ja/**/*.md' > results/ja-slop.json
node scripts/analyze.mjs results/ja-slop.json --lang ja --files --ci

# 参照コーパスに対する偽陽性チェック
node scripts/fp-audit.mjs results/ja-slop.json
```

詳細は [corpus/README.md](corpus/README.md) を参照してください。

## Style Generator (`generator/`)

新しいモデルや自分の好みの文体に合わせて、**「良いサンプル (`good`)」と「避けたいサンプル (`bad`)」から 3 層の成果物を一括再生成する**モジュールを同梱しています。

1. **Layer 1: textlint preset** (`presets/ja-*.js`) — 決定的な表層 lint
2. **Layer 2: Jev / `gemini-decision` 判定スキーマ** (`generator/styles/<id>/jev-judge.json`) — `score` / `noul` 型の確率的判定ルーブリック
3. **Layer 3: Agent Skill & Prompt** (`generator/styles/<id>/SKILL.md`, `PROMPT.md`) — 執筆・推敲用スキル定義（`agentskills.io` frontmatter 形式）

リファレンスサンプルとして以下をコミット済みです：
- `generator/styles/mizchi/` — 個人技術ブログ文体（慇懃無礼な敬語 / 常体の 2 モード、書き出し→`tl;dr`→詳細→まとめ・客観視・想定反論）
- `generator/styles/pulp-playlog/` — 体験記・プレイ日記向け（パルプ誇張 × 過度な自信と自虐の振り子。実例: https://dcss-playlog.mizchi.workers.dev/）

```sh
# 1. 手元の良いサンプル・悪いサンプルから FP/TP と推奨ルールを計測
node generator/profile.mjs \
  --good corpus/ja/human-reference \
  --bad corpus/ja/slop-samples \
  --out generator/styles/my-style/profile.json

# 2. style.json (+ profile.json) から preset / jev-judge.json / SKILL.md / PROMPT.md を一括生成
node generator/build-style.mjs generator/styles/my-style --write-preset

# 同梱リファレンススタイルの一括再生成
pnpm run gen:styles
```

## ライセンス

[MIT](LICENSE)
