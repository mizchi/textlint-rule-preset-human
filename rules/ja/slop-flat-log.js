// 平坦な出来事ログ検出 (材料はあるが思考・判断・読み手への翻訳が欠落した過去形羅列)
import { isInside, paragraphSource, sentences, metric } from "../../lib/common.js";

const PAST_END = /(た|だった|ました)[。！]?$/;
const THOUGHT = /(思っ|考え|迷っ|怖|焦っ|痛|助かっ|嬉し|悔し|はず|だろう|かもしれない|なぜなら|から(だ|です)|ので|つもり|読み|計算|期待|油断|狙い|判断|理由)/;

export function createFlatLogRule(defaults = {}) {
  return (context, options = {}) => {
    const { Syntax, RuleError, report, locator } = context;
    const opts = typeof options === "object" && options !== null ? options : {};
    const maxPastRun = opts.maxPastRun ?? defaults.maxPastRun ?? 6;
    const minPastPct = opts.minPastPct ?? defaults.minPastPct ?? 45;
    const minThoughtPct = opts.minThoughtPct ?? defaults.minThoughtPct ?? 8;
    let root;
    let total = 0;
    let pastCount = 0;
    let thoughtCount = 0;
    let run = 0;
    let maxRun = 0;

    return {
      [Syntax.Document](node) { root = node; },
      [Syntax.Header]() { run = 0; },
      [Syntax.CodeBlock]() { run = 0; },
      [Syntax.Paragraph](node) {
        if (isInside(node, [Syntax.ListItem, Syntax.BlockQuote, Syntax.Table])) return;
        const { text } = paragraphSource(node, Syntax);
        for (const s of sentences(text)) {
          if (!/[。！？!?]$/.test(s.text)) continue;
          total++;
          const isPast = PAST_END.test(s.text);
          if (isPast) {
            pastCount++;
            run++;
            if (run > maxRun) maxRun = run;
            if (run === maxPastRun) {
              report(node, new RuleError(`[past-run] 過去形終止 (〜た。) が ${maxPastRun} 文以上連続`, { padding: locator.range([0, 1]) }));
            }
          } else {
            run = 0;
          }
          if (THOUGHT.test(s.text)) thoughtCount++;
        }
      },
      [`${Syntax.Document}:exit`]() {
        if (total < 15) return;
        const pastPct = (pastCount / total) * 100;
        const thoughtPct = (thoughtCount / total) * 100;
        metric(context, root, "past_end_pct", pastPct);
        metric(context, root, "max_past_run", maxRun);
        metric(context, root, "thought_pct", thoughtPct);
        if (pastPct >= minPastPct && thoughtPct < minThoughtPct) {
          report(root, new RuleError(`[flat-log] 過去形出来事ログ過多・思考不足 (past=${pastPct.toFixed(0)}%, thought=${thoughtPct.toFixed(1)}%)`, { padding: locator.range([0, 1]) }));
        }
      },
    };
  };
}

export default createFlatLogRule();
