// イ形容詞 + です (KS-T B4: 流れの破綻の兆候) — 形態素解析
import { tokenize } from "kuromojin";
import { isInside, paragraphSource } from "../../lib/common.js";
export default (context) => {
  const { Syntax, RuleError, report } = context;
  return {
    async [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.BlockQuote, Syntax.Table])) return;
      const { text } = paragraphSource(node, Syntax);
      const toks = await tokenize(text);
      for (let i = 0; i + 1 < toks.length; i++) {
        const a = toks[i], b = toks[i + 1];
        if (a.pos === "形容詞" && a.conjugated_form === "基本形" && b.surface_form === "です") {
          const id = a.basic_form === "ない" || a.surface_form.endsWith("ない") ? "nai-desu" : "adj-desu";
          report(node, new RuleError(`[${id}] イ形容詞+です「${a.surface_form}です」`));
        }
      }
    },
  };
};
