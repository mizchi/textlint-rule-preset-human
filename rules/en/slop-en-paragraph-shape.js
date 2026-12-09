// Paragraph granularity (English counterpart of the ja rule; thresholds calibrated in results/en)
import { isInside, paragraphSource, sentences, metric } from "../../lib/common.js";
export default (context) => {
  const { Syntax, RuleError, report } = context;
  const counts = [];
  let root;
  return {
    [Syntax.Document](node) { root = node; },
    [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.ListItem, Syntax.BlockQuote, Syntax.Table])) return;
      const n = sentences(paragraphSource(node, Syntax).text).filter((s) => /[.!?]["')\]]?$/.test(s.text)).length;
      if (n === 0) return;
      counts.push(n);
      if (n >= 7) report(node, new RuleError(`[seven-plus] paragraph of ${n} sentences`));
    },
    [`${Syntax.Document}:exit`]() {
      if (counts.length < 5) return;
      const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
      metric(context, root, "sents_per_para", mean);
      metric(context, root, "one_sent_para_pct", (counts.filter((x) => x === 1).length / counts.length) * 100);
      metric(context, root, "para_sents_sd", Math.sqrt(counts.reduce((a, b) => a + (b - mean) ** 2, 0) / counts.length));
    },
  };
};
