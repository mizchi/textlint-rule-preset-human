// Web エッセイ・マーケティング記事に頻出する煽り・定型レトリックの検出
// 人間の良いエッセイ・解説記事での偽陽性を避けるため、単発で自然な表現 (エモ語尾・時代論・フック疑問・記号見出し) は
// 文書内で 2 回以上反復・共起したときだけ警告する。
import { isInside, paragraphSource, originalRange, metric } from "../../lib/common.js";

const IMMEDIATE_PATTERNS = [
  {
    id: "reframe-arrow",
    re: /(「[^」]{2,18}」から「[^」]{2,18}」へ|『[^』]{2,18}』から『[^』]{2,18}』へ|"[^"]{2,18}"から"[^"]{2,18}"へ)/g,
    message: "コピーライター的「AからBへ」リフレーミング",
  },
  {
    id: "clickbait-hook",
    re: /(時間(を|が)?溶かし|もう負けている|一気に公開|完全解説|徹底解説|徹底討論|1ミリも|お決まりのパターン|がオチです)/g,
    message: "煽り・クリックベイト表現",
  },
  {
    id: "disclaimer",
    re: /(最新(の情報|版|の安定版)?は公式[^。]{0,12}確認してください|執筆時点のもの(なので|です)|アップデートで変わ(ります|る可能性))/g,
    message: "過保護な免責定型句",
  },
];

// 単発では人間のエッセイにも出るため、2 回以上の出現・共起で警告するパターン
const REPEAT_PATTERNS = [
  {
    id: "hook-question",
    re: /(していませんか|そんな(経験|不安|悩み)[は、,]?ありませんか|感じていませんか|悩んでいませんか|思っていませんか|できるのでしょうか)[。？?]?/g,
    message: "読者への煽り・共感フック疑問文",
  },
  {
    id: "era-cliche",
    re: /(時代に(なった|なり|おいて|突入)|時代だからこそ|時代を生き抜く|が問われてい(ます|る))/g,
    message: "時代論クリシェ",
  },
  {
    id: "dramatic-emo",
    re: /(だからこそ[、,]|なのだと思います|なのです[。！]?$|そのものです[。！]?$|にほかなりません)/g,
    message: "大仰な因果強調・エモ語尾",
  },
  {
    id: "pseudo-heading",
    re: /^[■◆●▼▶★☆]\s*\S+/gm,
    message: "記号による疑似見出し (Markdown 見出しを使う)",
  },
];

export default (context) => {
  const { Syntax, RuleError, report, locator } = context;
  let root;
  let totalChars = 0;
  let totalHits = 0;
  const deferred = [];

  return {
    [Syntax.Document](node) { root = node; },
    [Syntax.Paragraph](node) {
      if (isInside(node, [Syntax.BlockQuote, Syntax.Table])) return;
      const { source, text } = paragraphSource(node, Syntax);
      totalChars += text.replace(/\s/g, "").length;

      for (const p of IMMEDIATE_PATTERNS) {
        const re = new RegExp(p.re.source, p.re.flags);
        for (const m of text.matchAll(re)) {
          totalHits++;
          const [s, e] = originalRange(source, m.index, m.index + m[0].length);
          report(node, new RuleError(`[${p.id}] ${p.message}「${m[0]}」`, { padding: locator.range([s, e]) }));
        }
      }

      for (const p of REPEAT_PATTERNS) {
        const re = new RegExp(p.re.source, p.re.flags);
        for (const m of text.matchAll(re)) {
          const [s, e] = originalRange(source, m.index, m.index + m[0].length);
          deferred.push({ node, id: p.id, message: p.message, text: m[0], range: [s, e] });
        }
      }
    },
    [`${Syntax.Document}:exit`]() {
      // 反復・共起が 2 件以上 (または即時パターンと合算で 2 件以上) のときのみ警告
      if (deferred.length + totalHits >= 2) {
        for (const d of deferred) {
          totalHits++;
          report(d.node, new RuleError(`[${d.id}] ${d.message}「${d.text}」`, { padding: locator.range(d.range) }));
        }
      }
      if (totalChars < 300) return;
      metric(context, root, "clickbait_rhetoric_per_1k", ((totalHits) * 1000) / totalChars);
    },
  };
};
