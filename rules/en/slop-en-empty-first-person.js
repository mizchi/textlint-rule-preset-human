// First-person opinion with no anchor ("I think this approach works well."): the laundering trace found in ja
import { isInside, paragraphSource, originalRange, sentences } from "../../lib/common.js";
import { properNouns } from "../../lib/en.js";
const OPINION = /^(Personally,? )?(I|We) (really )?(think|believe|feel|love|like|prefer|recommend|find|would recommend|highly recommend)\b/i;
export default (context) => {
  const { Syntax, RuleError, report, locator } = context;
  return {
    [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.BlockQuote, Syntax.Table])) return;
      const { source, text } = paragraphSource(node, Syntax);
      for (const s of sentences(text)) {
        if (!OPINION.test(s.text) || /\d|_/.test(s.text) || properNouns(s.text) > 0) continue;
        const [a, b] = originalRange(source, s.start, s.end);
        report(node, new RuleError(`[empty-opinion] first-person opinion with no anchor "${s.text.slice(0, 40)}"`, { padding: locator.range([a, b]) }));
      }
    },
  };
};
