// Playlog / experience-prose preset tuned for pulp-hyperbole style (hubris + self-deprecation).
// Strictly blocks flat event-log prose and generic AI/clickbait rhetoric, while intentionally disabling
// rules that would suppress intentional voice (exaggeration, colloquialisms, assertive cadence, story headings).
import docNarration from "../rules/ja/slop-doc-narration.js";
import templateClosing from "../rules/ja/slop-template-closing.js";
import generalization from "../rules/ja/slop-generalization.js";
import normLeak from "../rules/ja/slop-norm-leak.js";
import abstractTriple from "../rules/ja/slop-abstract-triple.js";
import negationFrame from "../rules/ja/slop-negation-frame.js";
import clickbaitRhetoric from "../rules/ja/slop-clickbait-rhetoric.js";
import dekiru from "../rules/ja/slop-dekiru.js";
import { createFlatLogRule } from "../rules/ja/slop-flat-log.js";
import structure from "../rules/ja/slop-structure.js";
import paragraphShape from "../rules/ja/slop-paragraph-shape.js";

const FLAT_LOG_OPTS = { maxPastRun: 4, minPastPct: 38, minThoughtPct: 10 };

export const rules = {
  "slop-doc-narration": docNarration,
  "slop-template-closing": templateClosing,
  "slop-generalization": generalization,
  "slop-norm-leak": normLeak,
  "slop-abstract-triple": abstractTriple,
  "slop-negation-frame": negationFrame,
  "slop-clickbait-rhetoric": clickbaitRhetoric,
  "slop-dekiru": dekiru,
  "slop-flat-log": createFlatLogRule(FLAT_LOG_OPTS),
  "slop-structure": structure,
  "slop-paragraph-shape": paragraphShape,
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
  // Tighter than technical prose: 4+ consecutive past-tense events or <10% thought/judgment fails.
  "slop-flat-log": FLAT_LOG_OPTS,
  "slop-structure": true,
  "slop-paragraph-shape": true,
};

export default { rules, rulesConfig };
