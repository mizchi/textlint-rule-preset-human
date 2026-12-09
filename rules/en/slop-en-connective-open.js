// Paragraphs opening with a formal connector (NW en.md connector stacking; slopscore EN transition_open)
import { isInside, paragraphSource } from "../../lib/common.js";
const OPEN = /^(Furthermore|Moreover|Additionally|Consequently|In addition|Nevertheless|Nonetheless|Thus|Hence|Indeed|Notably|Importantly|Firstly|Secondly|Lastly|Finally|Next|First|Second|Third),/;
export default (context) => {
  const { Syntax, RuleError, report } = context;
  let prev = false;
  return {
    [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.ListItem, Syntax.BlockQuote, Syntax.Table])) return;
      const m = paragraphSource(node, Syntax).text.match(OPEN);
      if (m) report(node, new RuleError(`[open] paragraph opens with "${m[1]}"`));
      if (m && prev) report(node, new RuleError(`[run] consecutive paragraphs open with a connector`));
      prev = !!m;
    },
    [Syntax.Header]() { prev = false; },
  };
};
