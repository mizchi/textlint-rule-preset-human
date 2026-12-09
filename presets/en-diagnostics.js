// Advisory diagnostics preset for English technical articles (human review / authoring feedback).
// Do NOT feed numeric targets to an LLM rewriter (induces Goodhart laundering).
import { rules as cleanupRules } from "./en-cleanup.js";
import paragraphShape from "../rules/en/slop-en-paragraph-shape.js";
import rhythm from "../rules/en/slop-en-rhythm.js";
import concreteness from "../rules/en/slop-en-concreteness.js";
import materialDensity from "../rules/en/slop-en-material-density.js";
import voice from "../rules/en/slop-en-voice.js";
import heading from "../rules/en/slop-en-heading.js";
import markup from "../rules/en/slop-en-markup.js";
import connectiveOpen from "../rules/en/slop-en-connective-open.js";

export const rules = {
  ...cleanupRules,
  "slop-en-paragraph-shape": paragraphShape,
  "slop-en-rhythm": rhythm,
  "slop-en-concreteness": concreteness,
  "slop-en-material-density": materialDensity,
  "slop-en-voice": voice,
  "slop-en-heading": heading,
  "slop-en-markup": markup,
  "slop-en-connective-open": connectiveOpen,
};

export const rulesConfig = Object.fromEntries(Object.keys(rules).map((k) => [k, true]));

export default { rules, rulesConfig };
