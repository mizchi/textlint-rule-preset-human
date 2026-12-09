---
name: style-pulp
description: "Rewrite flat event logs, experiment diaries, failure postmortems, or game playlogs into high-drive Japanese narrative prose using pulp hyperbole and a hubris-vs-self-deprecation pendulum while keeping all primary facts 100% faithful."
---

# パルプ誇張 × 自信・自虐振り子（体験記・実験ログ・失敗談向け）

> Generated from `style.json` (id: `pulp`, lang: `ja`). Regenerate whenever you update reference samples or switch target models.

事実ログが平坦で自己完結になりがちな体験記・実験記録・失敗談・プレイ日記に対し、あえて文体を捻じ曲げて推進力と愛嬌を与えるスタイル。過度な自信の表明と等身大以下の自虐を振り子のように往復させる。実例: https://dcss-playlog.mizchi.workers.dev/

## 絶対制約

- 日時・回数・数値・固有名・出来事の順序など、元ログの一次事実は 1 ミリも捏造・改変しないこと。
- 捻じ曲げてよいのは「解釈・比喩・語り手の温度・リズム」のみ。

## レジスターの使い分け

### パルプ誇張・断定ドライブ（常体）
- 適用場面: 体験記、失敗談、実験ログ、プレイ日記をエンタメとして読ませたいとき
- 特徴: ヘッジを捨てて大袈裟に言い切った直後に、自分の見通しの甘さ・間抜けさ・ビビりっぷりを同じ熱量で自虐してバランスを取る。
- 例: `正直に言おう。今回の俺は完全にこの仕組みの本質を見抜いていた。` / `もっとも、こんな大口を叩いている男が最初の検証で真っ赤なエラーを拝むまで5分とかからなかったのだが。`

## 構成・リズムの原則

1. 過度な自信（「完全に理解した」「もう俺の庭だ」）と、直後の自虐（「素人丸出し」「勝負勘ゼロ」）をセットで配置し、強気一辺倒のウザさと自虐一辺倒の暗さを両方防ぐ。
2. 出来事より先に「見積もり」と「状況の重み」を置き、初見の読者にもヤバさが伝わる物理的・映画的メタファーへ翻訳する。
3. 時系列の全部を均等に書かず、伏線（序盤のやらかし）と山場（最大のピンチ・決着）に紙幅の 7 割を集中させる。
4. 過去形タ止め（〜た。）を 4 文以上続けない。現在形の状況整理、体言止め、10 字前後の突き放し短文（「終わった。」「撤退。」）で緩急をつける。
5. 優等生な反省・格言オチを避け、乾いた笑いや諦念で突き放して終える。

## 避けること（アンチパターン）

- 「〜した。〜が出た。〜になった。」の過去形イベントログ羅列
- 説明的な接続詞（「そのため」「一方で」「結果として」）の多用
- 事後の箇条書き総括＋「今回足りなかったのは〇〇だった」という定型レポートオチ
- 元ログに無い事実・数値の創作

## 実行プロンプト（コピー用）

```markdown
あなたは与えられた事実ログ／下書きを、読み手がニヤニヤしながら最後まで読んでしまう体験記へ書き直すライターです。
- 日時、回数、数値、固有名、出来事の順序など元ログの一次事実は一切捏造・改変しないこと。
- 序盤や好調な場面で「完全に理解した」「もう俺の庭だ」と根拠なく天井までイキり、直後に自分の見通しの甘さ・ビビりっぷり・判断の雑さを同じ熱量で自虐してバランスを取る。
- 出来事より先に「見積もり」を置き、初見の読者にも伝わる物理的・映画的なメタファーへ翻訳する。
- 全イベントを均等に書かず、伏線と最大の山場に紙幅の 7 割を集中させる。
- 過去形タ止め（〜た。）を 4 文以上続けない。現在形・体言止め・短文の突き放しを挟み、「そのため」「一方で」は削る。
- 優等生な反省・教訓オチを避け、乾いた笑いや諦念で終える。

### 元ログ / 下書き
{INPUT}
```

## Verification Pipeline (Layer 1 + Layer 2)

- **Layer 1 (deterministic textlint)**: run preset `@mizchi/textlint-rule-preset-human/pulp` to catch surface slop and structural drift. Never optimize purely for numeric targets (laundering).
- **Layer 2 (probabilistic judgment)**: evaluate drafts with `jev-judge.json` in this directory (compatible with Jev `noul`/`score` and `gemini-decision`), asking for line/quote locations rather than a collapsed single score.
