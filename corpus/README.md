# Corpus Directory

このリポジトリは第三者が書いた公開記事の本文を含みません。手元でルールや閾値を調整するときは、以下の `.gitignore` 対象ディレクトリに配置して計測してください。

- `corpus/ja/human-reference/` — 自分が目標としたい公開記事（URL から手元で取得して配置。偽陽性監査に使用）
- `corpus/ja/slop-samples/` — あなたが「避けたい（slop だと思う）」サンプル記事をここに置く
- `corpus/en/human-reference/` / `corpus/en/slop-samples/` — 英語版の同様の枠

## 参考: 公開技術記事ソースの例（URL のみ）

偽陽性チェック用の参照記事を集める場合の公開ソース例（LLM 普及以前の記事を使うと文体ベースラインが安定します）：

- 日本語技術記事: Zenn 公開リポジトリ（例: 2022-12 以前の `published: true` 記事）
- 英語技術ブログ: [Go Blog](https://go.dev/blog/), [Rust Blog](https://blog.rust-lang.org/), [overreacted.io](https://overreacted.io/)
