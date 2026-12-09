// Advisory diagnostics preset for Japanese technical articles (human review / authoring feedback).
// Includes structural and material-density checks. Do NOT feed these numeric targets to an LLM rewriter
// (doing so induces Goodhart laundering without improving substance).
import { rules as cleanupRules } from "./ja-cleanup.js";
import paragraphShape from "../rules/ja/slop-paragraph-shape.js";
import rhythm from "../rules/ja/slop-rhythm.js";
import concreteness from "../rules/ja/slop-concreteness.js";
import materialDensity from "../rules/ja/slop-material-density.js";
import structure from "../rules/ja/slop-structure.js";
import flatLog from "../rules/ja/slop-flat-log.js";
import heading from "../rules/ja/slop-heading.js";
import markup from "../rules/ja/slop-markup.js";
import connectiveOpen from "../rules/ja/slop-connective-open.js";
import emptyEmphasis from "../rules/ja/slop-empty-emphasis.js";
import emptyOught from "../rules/ja/slop-empty-ought.js";
import translationese from "../rules/ja/slop-translationese.js";
import hedge from "../rules/ja/slop-hedge.js";
import colonEnd from "../rules/ja/slop-colon-end.js";
import iAdjDesu from "../rules/ja/slop-i-adj-desu.js";

export const rules = {
  ...cleanupRules,
  "slop-paragraph-shape": paragraphShape,
  "slop-rhythm": rhythm,
  "slop-concreteness": concreteness,
  "slop-material-density": materialDensity,
  "slop-structure": structure,
  "slop-flat-log": flatLog,
  "slop-heading": heading,
  "slop-markup": markup,
  "slop-connective-open": connectiveOpen,
  "slop-empty-emphasis": emptyEmphasis,
  "slop-empty-ought": emptyOught,
  "slop-translationese": translationese,
  "slop-hedge": hedge,
  "slop-colon-end": colonEnd,
  "slop-i-adj-desu": iAdjDesu,
};

export const rulesConfig = Object.fromEntries(Object.keys(rules).map((k) => [k, true]));

export default { rules, rulesConfig };
