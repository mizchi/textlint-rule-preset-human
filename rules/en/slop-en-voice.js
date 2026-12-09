// Voice metrics only (no flags until calibrated): contractions, second person, em-dashes per 1k words
import { isInside, metric, paragraphSource } from "../../lib/common.js";
import { words } from "../../lib/en.js";
export default (context) => {
  const { Syntax } = context;
  let root, n = 0, contr = 0, you = 0, em = 0;
  return {
    [Syntax.Document](node) { root = node; },
    [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.Table, Syntax.BlockQuote])) return;
      const { text } = paragraphSource(node, Syntax);
      n += words(text).length;
      contr += (text.match(/\b[A-Za-z]+['’](t|s|re|ve|ll|d|m)\b/g) || []).length;
      you += (text.match(/\b(you|your|you're|you'll)\b/gi) || []).length;
      em += (text.match(/—|(?<!-)--(?!-)/g) || []).length;
    },
    [`${Syntax.Document}:exit`]() {
      if (n < 300) return;
      metric(context, root, "contractions_per_1kw", (contr * 1000) / n);
      metric(context, root, "you_per_1kw", (you * 1000) / n);
      metric(context, root, "em_dash_per_1kw", (em * 1000) / n);
    },
  };
};
