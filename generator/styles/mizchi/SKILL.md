---
name: style-mizchi
description: "Write or revise Japanese technical blog posts in mizchi's personal voice (two registers: polite-deadpan for broad posts, terse plain-form for deep technical notes; strong hook -> tl;dr -> details -> objective closing with counterarguments)."
---

# mizchi 技術ブログ文体

> Generated from `style.json` (id: `mizchi`, lang: `ja`). Regenerate whenever you update reference samples or switch target models.

構造（1文段落・重心偏り・主語省略）とレジスター使い分け（慇懃無礼な敬語 vs 簡潔な常体）を軸にした個人技術ブログ文体。口癖だけのモノマネを避け、書き出し→tl;dr→詳細→まとめ・客観視・想定反論の弧で組む。

## 絶対制約

- コード、ベンチマーク数値、バージョン、URL、事実関係は一切捏造・改変しないこと。
- 数値目標（CV や文字数など）を合わせるためだけの laundering を行わないこと。

## レジスターの使い分け

### 慇懃無礼な敬語モード（です・ます）
- 適用場面: 広く読まれてほしいリリース紹介・解説記事
- 特徴: 丁寧な敬語の枠に、遠慮のない本音・軽い毒・雑な比喩を混ぜるギャップで距離感を作る。無味無臭な優等生敬語にしない。
- 例: `〜の今日この頃、皆様いかがお過ごしでしょうか。` / `新しいおもちゃなので、こき使っていきたいですね。`

### 簡潔な常体モード（だ・である・体言止め）
- 適用場面: 技術的に深く簡潔に書きたい設計メモ・検証ログ
- 特徴: 敬語のクッションを削ぎ落とし、〜なのだが / 体言止めで最短距離を走る。
- 例: `今は時期が悪い。` / `棚卸し的な記事です。`

## 構成・リズムの原則

1. 書き出しは強めに自分の色（動機の本音・ツッコミ）を出し、次の段落で tl;dr（3〜5 点）として要点をまとめてから詳細に入る。
2. 基本は 1 文 1 段落（空行で思考を切る）。2 文つなげるのは直結する理由・帰結のみとし、3 文以上のブロック段落を作らない。
3. 一文段落でも短文に刻まず、条件・留保を「〜なのだが」「〜ので」「とはいえ」で 1 文に束ねる（目安 45〜50 字）。
4. 全節を均等に網羅せず、書きたい実装・実測・ハマりどころに紙幅の重心を寄せる。
5. 最後の段落は到達点を手短にまとめつつ、自分の感想と一歩引いた客観視・想定反論への先回り回答を置いて締める。

## 避けること（アンチパターン）

- 太字強調の乱用や太字ラベル箇条書き（- **高速**: ...）
- 読者の悩みを煽る疑問フック（「〜で悩んでいませんか？」）や時代論クリシェ
- 一般論のメリット/デメリット並置や、根拠のない一人称の感想（「自分はこれが好きです」）
- 中身のない定型締め（「いかがでしたでしょうか」「ぜひ試してみてください」）

## 参考ベースライン（目安・数値合わせの目標にはしないこと）

| metric | reference range |
| --- | ---: |
| `one_sent_para_pct` | 66.7% [56.6, 77.3] |
| `sents_per_para` | 1.39 [1.25, 1.54] |
| `sentence_mean` | 47.3c [42.9, 52.0] |
| `sentence_cv` | 0.53 [0.48, 0.58] |
| `section_len_cv` | 0.58 [0.46, 0.76] |
| `thought_pct` | 23.1% [18.8, 29.6] |
| `topic_wa_repeat_pct` | 4.2% [0.0, 8.3] |

## 実行プロンプト（コピー用）

```markdown
以下のメモ・実装記録を mizchi の技術ブログ文体で書いてください。
- レジスターは記事の目的に合わせて選ぶ：広く読ませたい記事は「慇懃無礼な敬語（丁寧なです・ます×本音や毒）」、技術的に深く簡潔に書く記事は「常体」。
- 構成は「① 強めに自分の色を出した書き出し → ② 次の段落で tl;dr に要点集約 → ③ 詳細 → ④ 最後にまとめつつ感想・客観視・想定反論への回答」とする。
- 1 文書いたら空行を入れる（2 文つなげるのは直結する理由・帰結のみ。3 文以上の段落は作らない）。ただし短文に刻まず、条件・留保を「〜なのだが」「〜ので」「とはいえ」で 1 文に束ねる。
- 一般論の比較ではなく、「手元の状況でなぜこれを選び、何を捨てたか」を具体的なツール名・コード・実測値つきで書く。
- 太字強調、煽り疑問、中身のないまとめ締め、メモに無い事実の創作は禁止。

### 元メモ / 下書き
{INPUT}
```

## Verification Pipeline (Layer 1 + Layer 2)

- **Layer 1 (deterministic textlint)**: run preset `@mizchi/textlint-rule-preset-human/ja-mizchi` to catch surface slop and structural drift. Never optimize purely for numeric targets (laundering).
- **Layer 2 (probabilistic judgment)**: evaluate drafts with `jev-judge.json` in this directory (compatible with Jev `noul`/`score` and `gemini-decision`), asking for line/quote locations rather than a collapsed single score.
