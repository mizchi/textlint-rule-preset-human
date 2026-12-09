// Sentence-length burstiness in words (NW en.md: human CV 0.62 vs AI 0.24, floor 0.40) and hedged endings
import { isInside, paragraphSource, sentences, metric } from "../../lib/common.js";
import { words } from "../../lib/en.js";
const HEDGE = /\b(might|may|could|probably|perhaps|maybe|likely|I think|I guess|I suspect|seems?|appears?)\b|\?$/i;
export default (context) => {
  const { Syntax, RuleError, report, locator } = context;
  const lens = [];
  let hedges = 0, root;
  return {
    [Syntax.Document](node) { root = node; },
    [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.ListItem, Syntax.BlockQuote, Syntax.Table])) return;
      for (const s of sentences(paragraphSource(node, Syntax).text)) {
        if (!/[.!?]["')\]]?$/.test(s.text)) continue;
        const n = words(s.text).length;
        if (n === 0) continue;
        lens.push(n);
        if (HEDGE.test(s.text)) hedges++;
      }
    },
    [`${Syntax.Document}:exit`]() {
      if (lens.length < 10) return;
      const mean = lens.reduce((a, b) => a + b, 0) / lens.length;
      const cv = Math.sqrt(lens.reduce((a, b) => a + (b - mean) ** 2, 0) / lens.length) / mean;
      metric(context, root, "sentence_cv", cv);
      metric(context, root, "sentence_mean_words", mean);
      metric(context, root, "short_sent_pct", (lens.filter((x) => x <= 8).length / lens.length) * 100);
      metric(context, root, "hedge_sent_pct", (hedges / lens.length) * 100);
      if (cv < 0.4) report(root, new RuleError(`[low-cv] sentence-length CV ${cv.toFixed(2)} (<0.40)`, { padding: locator.range([0, 1]) }));
    },
  };
};
