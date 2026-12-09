// 過剰な対比否定・防衛的否定フレームの検出
// 単発の否定対比は自然な日本語のため許容し、局所連続 (cluster) と文書全体の密度 (density) を検出する。
import { isInside, paragraphSource, sentences, metric } from "../../lib/common.js";

// 1. 後置き否定対比: 「〜であり、〜ではない」「〜だが、〜ではない」
const A_NOT_B = /(であり|であって|だが|ですが|ものの|一方で)[、,][^。]{1,45}(ではない|ではありません|じゃない|わけではない|わけではありません)[。！]?$/;
// 2. 前置き否定対比: 「〜ではなく、〜である」「〜ではなく「〜」」(not X, but Y 調、読点省略も含む)
const NOT_A_BUT_B = /(ではなく|じゃなく|ではなくて|でなく|だけじゃなく|だけではなく)[、,]?[^。]{2,55}(だ|である|です|になる|となる|にある|している|します|いる|ある|いく|よい|良い|重要だ|大切だ|そのものです|前提になっている|変えただけ|置き換え)[。！]?$/;
// 3. 防衛的否定・先回り限定
const DEFENSIVE_NEG = /(というわけではない|わけではありません|を意味する(もの)?ではない|に限った話ではない|とは限らない|だけではない|だけの問題ではない)/;
// 否定終止 (2 文跨ぎ転換および否定終止率用)
const NEG_END = /(ではない|ではありません|じゃない|わけではない|わけではありません|ない|ません)[。！]?$/;
const STRONG_NEG_END = /(ではない|ではありません|じゃない|わけではない|わけではありません|のではない|のではありません)[。！]?$/;
const POS_TURN = /^(むしろ|重要なのは|必要なのは|大切なのは|本質は|実際は|実際には|本来|目指すのは|狙いは|ポイントは|ここでは|代わりに|最初から|どこも|今は|ただ|後の工程)/;

export default (context) => {
  const { Syntax, RuleError, report, locator } = context;
  let root;
  let totalSents = 0;
  let totalChars = 0;
  let frameCount = 0;
  let negEndCount = 0;
  let prevStrongNeg = false;
  let sentIdx = 0;
  let lastHitIdx = -99;

  return {
    [Syntax.Document](node) { root = node; },
    [Syntax.Header]() { prevStrongNeg = false; },
    [Syntax.CodeBlock]() { prevStrongNeg = false; },
    [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.ListItem, Syntax.BlockQuote, Syntax.Table])) return;
      const { text } = paragraphSource(node, Syntax);
      const ss = sentences(text).filter((s) => /[。！？!?]$/.test(s.text));
      let paraHits = 0;
      for (const s of ss) {
        totalSents++;
        totalChars += s.text.replace(/\s/g, "").length;
        const negEnd = NEG_END.test(s.text);
        if (negEnd) negEndCount++;

        const matched =
          A_NOT_B.test(s.text) ||
          NOT_A_BUT_B.test(s.text) ||
          DEFENSIVE_NEG.test(s.text) ||
          (prevStrongNeg && !negEnd && POS_TURN.test(s.text));

        if (matched) {
          frameCount++;
          paraHits++;
          if (paraHits === 2 || sentIdx - lastHitIdx <= 2) {
            report(node, new RuleError(`[neg-frame-cluster] 対比・否定フレームが近接して反復「${s.text.slice(0, 32)}」`, { padding: locator.range([0, 1]) }));
          }
          lastHitIdx = sentIdx;
        }
        prevStrongNeg = STRONG_NEG_END.test(s.text);
        sentIdx++;
      }
    },
    [`${Syntax.Document}:exit`]() {
      if (totalSents < 10) return;
      const pct = (frameCount / totalSents) * 100;
      const per1k = totalChars > 0 ? (frameCount * 1000) / totalChars : 0;
      const negEndPct = (negEndCount / totalSents) * 100;
      metric(context, root, "neg_frame_pct", pct);
      metric(context, root, "neg_frame_per_1k", per1k);
      metric(context, root, "neg_end_pct", negEndPct);
      if (pct >= 8 && frameCount >= 3) {
        report(root, new RuleError(`[neg-frame-density] 対比・否定フレーム ${pct.toFixed(1)}% (${frameCount}/${totalSents} 文, >=8%)`, { padding: locator.range([0, 1]) }));
      }
    },
  };
};
