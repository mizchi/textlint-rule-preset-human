// 見出しの形 (NW: 対称的な見出し / 名詞ラベル率, KS-T B9)
import { isInside } from "../../lib/common.js";
const TEMPLATE = /^(\d+[.．]\s*)?(概要|はじめに|始めに|まとめ|おわりに|終わりに|メリット|デメリット|背景|結論|今後の展望|今後の課題|注意点|ポイント|ベストプラクティス|前提条件|前提|導入|実装例|使い方|課題|解決策|応用例|発展|トラブルシューティング|参考(文献|資料|リンク)?)$/;
const PRED = /(する|した|しない|しよう|してみた|できる|できない|ある|ない|いい|よい|だ|である|なる|なった|った|たい|ます|です|れる|かった|すぎる|みる|[！!])$/;
const EMOJI = /\p{Extended_Pictographic}/u;
export default (context) => {
  const { Syntax, RuleError, report, getSource } = context;
  return {
    [Syntax.Header](node) {
      const raw = getSource(node).replace(/^#+\s*/, "").trim();
      const t = raw.replace(/\p{Extended_Pictographic}|️/gu, "").replace(/`/g, "").trim();
      if (TEMPLATE.test(t)) report(node, new RuleError(`[template] 定型見出し「${t}」`));
      if (EMOJI.test(raw)) report(node, new RuleError(`[emoji] 見出しの絵文字「${raw}」`));
      if (/^(\d+[.．)]|ステップ\s*\d|Step\s*\d|STEP\s*\d|その\d)/i.test(t)) report(node, new RuleError(`[numbered] 番号付き見出し「${t}」`));
      const statement = !/[？?]$|のか$|か$/.test(t) && (PRED.test(t) || /[。、]/.test(t));
      if (statement && node.depth >= 2) report(node, new RuleError(`[statement] 文の形の見出し「${t}」`));
    },
  };
};
