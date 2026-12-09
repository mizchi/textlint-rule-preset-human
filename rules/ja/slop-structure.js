// 日本語文章の構造・結束性メトリクス (セクション重心偏り・文頭トピック反復・文末多様性・水平線密度)
// まずは連続メトリクス (SLOP_METRICS=1) として計測し、コーパスで AUC を検証する。
import { isInside, paragraphSource, sentences, metric } from "../../lib/common.js";

const TOPIC_WA = /^[^、。]{1,12}は/;
const END_CLASS = [
  ["hedge_q", /(だろう|でしょう|かもしれない|かもしれません|と思う|と思います|はず|はずです|ようだ|ようです|らしい|かな|かも|か|？|\?)$/],
  ["neg", /(ではない|ではありません|じゃない|わけではない|わけではありません|ない|ません)$/],
  ["past", /(ました|た|だった)$/],
  ["desu_masu", /(です|ます)$/],
  ["da_dearu", /(だ|である)$/],
];

function classifyEnd(s) {
  const b = s.replace(/[。！？!?]+$/, "");
  for (const [k, re] of END_CLASS) if (re.test(b)) return k;
  return "other";
}

export default (context) => {
  const { Syntax, RuleError, report, locator } = context;
  let root;
  const secLens = [];
  let curSecChars = 0;
  let hasSection = false;
  let hrCount = 0;
  let totalSents = 0;
  let prevTopicWa = false;
  let topicWaPairs = 0;
  let topicWaRepeats = 0;
  const endCounts = {};

  return {
    [Syntax.Document](node) { root = node; },
    [Syntax.Header]() {
      if (hasSection) secLens.push(curSecChars);
      hasSection = true;
      curSecChars = 0;
      prevTopicWa = false;
    },
    [Syntax.HorizontalRule]() {
      hrCount++;
    },
    [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.ListItem, Syntax.BlockQuote, Syntax.Table])) return;
      const { text } = paragraphSource(node, Syntax);
      const chars = text.replace(/\s/g, "").length;
      if (hasSection) curSecChars += chars;

      for (const s of sentences(text)) {
        if (!/[。！？!?]$/.test(s.text)) continue;
        totalSents++;
        const isWa = TOPIC_WA.test(s.text);
        if (totalSents > 1) {
          topicWaPairs++;
          if (prevTopicWa && isWa) topicWaRepeats++;
        }
        prevTopicWa = isWa;
        const ec = classifyEnd(s.text);
        endCounts[ec] = (endCounts[ec] || 0) + 1;
      }
    },
    [`${Syntax.Document}:exit`]() {
      if (hasSection) secLens.push(curSecChars);
      const nonEmptySecs = secLens.filter((x) => x > 0);
      if (nonEmptySecs.length >= 3) {
        const mean = nonEmptySecs.reduce((a, b) => a + b, 0) / nonEmptySecs.length;
        const sd = Math.sqrt(nonEmptySecs.reduce((a, b) => a + (b - mean) ** 2, 0) / nonEmptySecs.length);
        const secCv = mean > 0 ? sd / mean : 0;
        metric(context, root, "section_len_cv", secCv);
        metric(context, root, "hr_per_section", hrCount / nonEmptySecs.length);
        if (nonEmptySecs.length >= 4 && secCv < 0.25) {
          report(root, new RuleError(`[low-section-cv] セクション長の偏りが極端に小さい CV ${secCv.toFixed(2)} (<0.25)`, { padding: locator.range([0, 1]) }));
        }
      }
      if (totalSents >= 10) {
        const waRepPct = topicWaPairs > 0 ? (topicWaRepeats / topicWaPairs) * 100 : 0;
        metric(context, root, "topic_wa_repeat_pct", waRepPct);
        let H = 0;
        for (const c of Object.values(endCounts)) {
          const p = c / totalSents;
          if (p > 0) H -= p * Math.log2(p);
        }
        metric(context, root, "ending_entropy", H);
      }
    },
  };
};
