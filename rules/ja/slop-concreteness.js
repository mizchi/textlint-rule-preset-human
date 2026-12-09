// 具体性アンカーの無い段落 (JevSlop specificity / personalEvidence の静的近似)
//  concrete:  inline code, link, 数字, ASCII 固有名, 「」引用
//  firsthand: 一人称 or 体験動詞
import { isInside, paragraphSource, FIRST_PERSON, metric } from "../../lib/common.js";
const EXPERIENCE = /(てみ(た|ました|る|ると|たら)|試し(た|ました|てみ)|動かし(た|てみ)|ハマ(っ|り)|詰ま(っ|り)|気づ(い|き)|驚(い|き)|困(っ|り)|思っ(た|て)|感じ(た|ました)|やってみ|作っ(た|てみ)|書い(た|てみ)|使っ(た|てみ)|わかった|分かった)/;
function hasType(node, types) {
  if (types.includes(node.type)) return true;
  return (node.children || []).some((c) => hasType(c, types));
}
export default (context) => {
  const { Syntax, RuleError, report, locator } = context;
  let root, mTotal = 0, firsthand = 0, noConcrete = 0, noAnchor = 0;
  return {
    [Syntax.Document](node) { root = node; },
    [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.ListItem, Syntax.BlockQuote, Syntax.Table])) return;
      const { text } = paragraphSource(node, Syntax);
      const len = text.replace(/[_\s]/g, "").length;
      if (len < 30) return;
      mTotal++;
      const concrete = hasType(node, [Syntax.Code, Syntax.Link]) || /[0-9０-９]|[A-Za-z]{2,}|「[^」]+」|『[^』]+』/.test(text);
      const fh = FIRST_PERSON.test(text) || EXPERIENCE.test(text);
      if (fh) firsthand++;
      if (!concrete) noConcrete++;
      if (!concrete && !fh) noAnchor++;
      // 短い一文段落への誤検出を避けるため、段落単位の指摘は 60 字以上に限定
      if (len >= 60) {
        if (!concrete) report(node, new RuleError(`[no-concrete] コード・数字・固有名・引用のどれも無い段落`));
        if (!concrete && !fh) report(node, new RuleError(`[no-anchor] 具体物も一人称/体験も無い段落`));
      }
    },
    [`${Syntax.Document}:exit`]() {
      if (mTotal < 5) return;
      const r = firsthand / mTotal;
      metric(context, root, "firsthand_para_pct", r * 100);
      metric(context, root, "no_concrete_para_pct", (noConcrete / mTotal) * 100);
      metric(context, root, "no_anchor_para_pct", (noAnchor / mTotal) * 100);
      if (r < 0.15) report(root, new RuleError(`[firsthand-ratio] 一人称/体験のある段落 ${(r * 100).toFixed(0)}% (<15%)`, { padding: locator.range([0, 1]) }));
    },
  };
};
