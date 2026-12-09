// Auto-generated preset for style "mizchi" (mizchi 技術ブログ文体).
// Source: generator/styles/mizchi/style.json
import slopTemplateClosing from "../rules/ja/slop-template-closing.js";
import slopGeneralization from "../rules/ja/slop-generalization.js";
import slopNormLeak from "../rules/ja/slop-norm-leak.js";
import slopAbstractTriple from "../rules/ja/slop-abstract-triple.js";
import slopEmptyFirstPerson from "../rules/ja/slop-empty-first-person.js";
import slopNegationFrame from "../rules/ja/slop-negation-frame.js";
import slopClickbaitRhetoric from "../rules/ja/slop-clickbait-rhetoric.js";
import slopParagraphShape from "../rules/ja/slop-paragraph-shape.js";
import slopStructure from "../rules/ja/slop-structure.js";
import slopFlatLog from "../rules/ja/slop-flat-log.js";

export const rules = {
  "slop-template-closing": slopTemplateClosing,
  "slop-generalization": slopGeneralization,
  "slop-norm-leak": slopNormLeak,
  "slop-abstract-triple": slopAbstractTriple,
  "slop-empty-first-person": slopEmptyFirstPerson,
  "slop-negation-frame": slopNegationFrame,
  "slop-clickbait-rhetoric": slopClickbaitRhetoric,
  "slop-paragraph-shape": slopParagraphShape,
  "slop-structure": slopStructure,
  "slop-flat-log": slopFlatLog,
};

export const rulesConfig = {
  "slop-template-closing": true,
  "slop-generalization": true,
  "slop-norm-leak": true,
  "slop-abstract-triple": true,
  "slop-empty-first-person": true,
  "slop-negation-frame": true,
  "slop-clickbait-rhetoric": true,
  "slop-paragraph-shape": true,
  "slop-structure": true,
  "slop-flat-log": true,
};

export default { rules, rulesConfig };
