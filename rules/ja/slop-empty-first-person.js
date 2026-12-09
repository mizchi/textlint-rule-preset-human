// 中身のない一人称: 一人称 + 意見の文末で、数字・コード・固有名を含まない文 (laundering の痕跡)
// measured: ai-fixed 0.51/1k chars, human 0.02-0.07, ai-plain 0.01 (scripts/material-probe.mjs)
import { isInside, paragraphSource, originalRange, sentences, FIRST_PERSON } from "../../lib/common.js";
const OPINION_END = /(と思います|と思う|と考えています|気に入っています|おすすめします|好きです|選びます|選ぶ|便利です|ではないでしょうか)[。！]?$/;
export default (context) => {
  const { Syntax, RuleError, report, locator } = context;
  return {
    [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.BlockQuote, Syntax.Table])) return;
      const { source, text } = paragraphSource(node, Syntax);
      for (const s of sentences(text)) {
        if (!FIRST_PERSON.test(s.text) || !OPINION_END.test(s.text)) continue;
        if (/[0-9_]|[A-Za-z]{2,}|「/.test(s.text)) continue; // carries a concrete anchor (masked code is "_")
        const [a, b] = originalRange(source, s.start, s.end);
        report(node, new RuleError(`[empty-opinion] 根拠の無い一人称の意見「${s.text.slice(0, 30)}」`, { padding: locator.range([a, b]) }));
      }
    },
  };
};
