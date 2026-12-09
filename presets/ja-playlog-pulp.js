// Auto-generated preset for style "pulp-playlog" (パルプ誇張 × 自信・自虐振り子（体験記・プレイ日記向け）).
// Source: generator/styles/pulp-playlog/style.json
import slopDocNarration from "../rules/ja/slop-doc-narration.js";
import slopTemplateClosing from "../rules/ja/slop-template-closing.js";
import slopGeneralization from "../rules/ja/slop-generalization.js";
import slopNormLeak from "../rules/ja/slop-norm-leak.js";
import slopAbstractTriple from "../rules/ja/slop-abstract-triple.js";
import slopNegationFrame from "../rules/ja/slop-negation-frame.js";
import slopClickbaitRhetoric from "../rules/ja/slop-clickbait-rhetoric.js";
import slopDekiru from "../rules/ja/slop-dekiru.js";
import { createFlatLogRule } from "../rules/ja/slop-flat-log.js";
import slopStructure from "../rules/ja/slop-structure.js";
import slopParagraphShape from "../rules/ja/slop-paragraph-shape.js";

export const rules = {
  "slop-doc-narration": slopDocNarration,
  "slop-template-closing": slopTemplateClosing,
  "slop-generalization": slopGeneralization,
  "slop-norm-leak": slopNormLeak,
  "slop-abstract-triple": slopAbstractTriple,
  "slop-negation-frame": slopNegationFrame,
  "slop-clickbait-rhetoric": slopClickbaitRhetoric,
  "slop-dekiru": slopDekiru,
  "slop-flat-log": createFlatLogRule({"maxPastRun":4,"minPastPct":38,"minThoughtPct":10}),
  "slop-structure": slopStructure,
  "slop-paragraph-shape": slopParagraphShape,
};

export const rulesConfig = {
  "slop-doc-narration": true,
  "slop-template-closing": true,
  "slop-generalization": true,
  "slop-norm-leak": true,
  "slop-abstract-triple": true,
  "slop-negation-frame": true,
  "slop-clickbait-rhetoric": true,
  "slop-dekiru": true,
  "slop-flat-log": {"maxPastRun":4,"minPastPct":38,"minThoughtPct":10},
  "slop-structure": true,
  "slop-paragraph-shape": true,
};

export default { rules, rulesConfig };
