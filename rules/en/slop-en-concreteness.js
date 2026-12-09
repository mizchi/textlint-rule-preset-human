// Paragraphs without a concrete anchor (static proxy for JevSlop specificity / personalEvidence)
import { isInside, paragraphSource, sentences, metric } from "../../lib/common.js";
import { words, FIRST_PERSON_EN, EXPERIENCE_EN, properNouns } from "../../lib/en.js";
const hasType = (n, types) => types.includes(n.type) || (n.children || []).some((c) => hasType(c, types));
export default (context) => {
  const { Syntax, RuleError, report } = context;
  let root, total = 0, firsthand = 0, noConcrete = 0;
  return {
    [Syntax.Document](node) { root = node; },
    [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.ListItem, Syntax.BlockQuote, Syntax.Table])) return;
      const { text } = paragraphSource(node, Syntax);
      if (words(text).length < 40) return;
      total++;
      const concrete = hasType(node, [Syntax.Code, Syntax.Link]) || /\d|["“][^"”]{3,}["”]/.test(text) || sentences(text).some((s) => properNouns(s.text) > 0);
      const fh = FIRST_PERSON_EN.test(text) || EXPERIENCE_EN.test(text);
      if (fh) firsthand++;
      if (!concrete) { noConcrete++; report(node, new RuleError(`[no-concrete] no code, number, name or quote in this paragraph`)); }
    },
    [`${Syntax.Document}:exit`]() {
      if (total < 3) return;
      metric(context, root, "firsthand_para_pct", (firsthand / total) * 100);
      metric(context, root, "no_concrete_para_pct", (noConcrete / total) * 100);
    },
  };
};
