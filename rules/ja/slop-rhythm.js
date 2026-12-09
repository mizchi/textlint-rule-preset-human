// 文長の揺らぎ (NW burstiness, 日本語は advisory) と長い断定の連続 (KS-C A4)
import { isInside, paragraphSource, sentences, metric } from "../../lib/common.js";
const HEDGE = /(だろう|でしょう|かもしれない|かもしれません|と思う|と思います|はず|はずです|ようだ|ようです|らしい|かな|かも)$/;
const QUESTION = /(だろうか|でしょうか|なのか|のか|ますか|ですか|[？?])$/;
const body = (s) => s.replace(/[。！？!?]+$/, "");
export default (context) => {
  const { Syntax, RuleError, report, locator } = context;
  const lens = [];
  let run = 0, hedges = 0, questions = 0, root;
  return {
    [Syntax.Document](node) { root = node; },
    [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.ListItem, Syntax.BlockQuote, Syntax.Table])) return;
      const { text } = paragraphSource(node, Syntax);
      for (const s of sentences(text)) {
        if (!/[。！？!?]$/.test(s.text)) continue;
        lens.push(s.text.length);
        const b = body(s.text);
        const hedged = HEDGE.test(b);
        const questioned = QUESTION.test(b) || /[？?]$/.test(s.text);
        if (hedged) hedges++;
        if (questioned) questions++;
        run = s.text.length >= 50 && !hedged && !questioned ? run + 1 : 0;
        if (run === 3) report(node, new RuleError(`[assert-run] 50 字以上の断定文が 3 連続`, { padding: locator.range([0, 1]) }));
      }
    },
    [Syntax.Header]() { run = 0; },
    [Syntax.CodeBlock]() { run = 0; },
    [`${Syntax.Document}:exit`]() {
      if (lens.length < 10) return;
      const mean = lens.reduce((a, b) => a + b, 0) / lens.length;
      const sd = Math.sqrt(lens.reduce((a, b) => a + (b - mean) ** 2, 0) / lens.length);
      const cv = sd / mean;
      metric(context, root, "sentence_cv", cv);
      metric(context, root, "sentence_mean", mean);
      metric(context, root, "hedge_end_pct", (hedges / lens.length) * 100);
      metric(context, root, "question_end_pct", (questions / lens.length) * 100);
      if (cv < 0.35) report(root, new RuleError(`[low-cv] 文長 CV ${cv.toFixed(2)} (<0.35)`, { padding: locator.range([0, 1]) }));
    },
  };
};
