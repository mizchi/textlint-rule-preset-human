// 段落頭の形式的接続詞 (NW ja_setsuzoku_open, KS-T B6 「さらに/また/加えて」の連打)
import { isInside, paragraphSource } from "../../lib/common.js";
const OPEN = /^(さらに|また|そして|加えて|一方で|一方|したがって|そのため|このように|つまり|なお|まず|次に|最後に)、/;
export default (context) => {
  const { Syntax, RuleError, report } = context;
  let prev = false;
  return {
    [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.ListItem, Syntax.BlockQuote, Syntax.Table])) return;
      const { text } = paragraphSource(node, Syntax);
      const m = text.match(OPEN);
      if (m) report(node, new RuleError(`[open] 段落頭の接続詞「${m[1]}」`));
      if (m && prev) report(node, new RuleError(`[run] 接続詞で始まる段落が連続`));
      prev = !!m;
    },
    [Syntax.Header]() { prev = false; },
  };
};
