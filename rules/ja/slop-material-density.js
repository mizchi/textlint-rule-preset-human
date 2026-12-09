// 書き手の材料の密度: 地の文 1k 字あたりの数字と英字固有名 (scripts/material-probe.mjs)
// measured per 1k chars: digits human 11.8-21.2 / ai-plain 3.9; latin names human 34.8-37.0 / ai-plain 16.4
import { isInside, metric } from "../../lib/common.js";
export default (context) => {
  const { Syntax, RuleError, report, locator, getSource } = context;
  let root, chars = 0, digits = 0, names = 0;
  return {
    [Syntax.Document](node) { root = node; },
    [Syntax.Str](node) {
      if (isInside(node, [Syntax.Header, Syntax.Table, Syntax.BlockQuote, Syntax.Link])) return;
      const t = node.value.replace(/https?:\S+/g, "");
      chars += t.replace(/\s/g, "").length;
      digits += (t.match(/\d+(\.\d+)?/g) || []).length;
      names += (t.match(/\b[A-Za-z][A-Za-z0-9.+-]{2,}\b/g) || []).length;
    },
    [`${Syntax.Document}:exit`]() {
      if (chars < 1000) return;
      const d = (digits * 1000) / chars, n = (names * 1000) / chars;
      metric(context, root, "digits_per_1k", d);
      metric(context, root, "latin_names_per_1k", n);
      if (d < 5 && n < 20) report(root, new RuleError(`[low-material] 数字 ${d.toFixed(1)}/1k・固有名 ${n.toFixed(1)}/1k (人間の技術記事は 12+ / 35+)`, { padding: locator.range([0, 1]) }));
    },
  };
};
