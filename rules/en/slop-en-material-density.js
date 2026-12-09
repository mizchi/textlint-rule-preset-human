// Writer's material per 1k prose words: digits, proper nouns (capitalised, non-initial), inline code
import { isInside, metric, paragraphSource, sentences } from "../../lib/common.js";
import { words, properNouns } from "../../lib/en.js";
export default (context) => {
  const { Syntax, RuleError, report, locator } = context;
  let root, n = 0, digits = 0, names = 0, code = 0;
  return {
    [Syntax.Document](node) { root = node; },
    [Syntax.Code](node) { if (!isInside(node, [Syntax.Header, Syntax.Table])) code++; },
    [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.Table, Syntax.BlockQuote])) return;
      const { text } = paragraphSource(node, Syntax);
      n += words(text).length;
      digits += (text.match(/\d+(\.\d+)?/g) || []).length;
      for (const s of sentences(text)) names += properNouns(s.text);
    },
    [`${Syntax.Document}:exit`]() {
      if (n < 300) return;
      metric(context, root, "digits_per_1kw", (digits * 1000) / n);
      metric(context, root, "proper_nouns_per_1kw", (names * 1000) / n);
      metric(context, root, "inline_code_per_1kw", (code * 1000) / n);
    },
  };
};
