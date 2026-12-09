// 段落の粒度 (NW 談話形状: 文/段落 1.45, 一文段落 64%, 5 文以上 0%; KS-C A5)
import { isInside, paragraphSource, sentences, metric } from "../../lib/common.js";
export default (context) => {
  const { Syntax, RuleError, report, locator } = context;
  const counts = [];
  let root;
  return {
    [Syntax.Document](node) { root = node; },
    [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.ListItem, Syntax.BlockQuote, Syntax.Table])) return;
      const { text } = paragraphSource(node, Syntax);
      const n = sentences(text).filter((s) => /[。！？!?]$/.test(s.text)).length;
      if (n === 0) return;
      counts.push(n);
      if (n >= 5) report(node, new RuleError(`[five-plus] 1 段落 ${n} 文`));
    },
    [`${Syntax.Document}:exit`]() {
      if (counts.length < 5) return;
      const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
      const one = counts.filter((x) => x === 1).length / counts.length;
      metric(context, root, "sents_per_para", mean);
      metric(context, root, "one_sent_para_pct", one * 100);
      metric(context, root, "five_plus_para_pct", (counts.filter((x) => x >= 5).length / counts.length) * 100);
      if (mean > 2.0) report(root, new RuleError(`[mean-sents] 文/段落 平均 ${mean.toFixed(2)} (>2.0)`, { padding: locator.range([0, 1]) }));
      if (one < 0.39) report(root, new RuleError(`[one-sent-ratio] 一文段落 ${(one * 100).toFixed(0)}% (<39%)`, { padding: locator.range([0, 1]) }));
    },
  };
};
