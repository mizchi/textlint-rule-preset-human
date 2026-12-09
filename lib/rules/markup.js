// 太字・絵文字・太字ラベル箇条書き・リスト比率 (KS-T B5: 太字は 1 節 1〜2 箇所). Language-independent; re-exported by rules/ja and rules/en.
import { isInside, metric } from "../common.js";
const EMOJI = /\p{Extended_Pictographic}/u;
export default (context) => {
  const { Syntax, RuleError, report, getSource } = context;
  let section = { strong: 0, node: null };
  let root, listChars = 0, paraChars = 0, sections = 0, strongTotal = 0;
  const flush = () => {
    if (section.strong > 2 && section.node) report(section.node, new RuleError(`[bold-density] 1 節に太字 ${section.strong} 箇所 (>2)`));
  };
  return {
    [Syntax.Document](node) { section = { strong: 0, node }; root = node; },
    [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.Table, Syntax.BlockQuote])) return;
      const n = getSource(node).length;
      if (isInside(node, [Syntax.ListItem])) listChars += n; else paraChars += n;
    },
    [Syntax.Header](node) { flush(); sections++; section = { strong: 0, node }; },
    [Syntax.Strong](node) { if (!isInside(node, [Syntax.Header, Syntax.Table])) section.strong++; strongTotal++; },
    [`${Syntax.Document}:exit`]() {
      flush();
      metric(context, root, "list_char_pct", (listChars / Math.max(1, listChars + paraChars)) * 100);
      metric(context, root, "bold_per_section", strongTotal / Math.max(1, sections));
    },
    [Syntax.ListItem](node) {
      const raw = getSource(node).replace(/^\s*([-*+]|\d+[.)])\s*/, "");
      if (/^\*\*[^*]{1,30}\*\*\s*[:：]/.test(raw) || /^\*\*[^*]{1,30}[:：]\*\*/.test(raw)) {
        report(node, new RuleError(`[bold-label] 太字ラベル付き箇条書き「${raw.slice(0, 24)}」`));
      }
    },
    [Syntax.Str](node) {
      if (isInside(node, [Syntax.Header, Syntax.Table, Syntax.CodeBlock])) return;
      if (EMOJI.test(node.value)) report(node, new RuleError(`[emoji] 本文の絵文字`));
    },
  };
};
