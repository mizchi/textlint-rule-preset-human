// Voice-calibrated textlint preset for mizchi-style Japanese technical articles.
// Calibrated against 186 pure mizchi Zenn articles (AI-disclaimed posts excluded):
// - Keeps structural & anti-slop rules with low FP on mizchi's corpus (one-sent paragraphs,
//   section weight asymmetry, no clickbait-rhetoric, no flat-log, no excessive negation, no empty first-person).
// - Excludes rules that false-positive on mizchi's natural essays/intros (material-density 8.6%,
//   markup 5.9%, doc-narration "紹介します" 5.9%, assert-run 50.5%, firsthand-ratio 45.7%,
//   statement headings 40.9%, connective-open 36.6%, i-adj-desu 31.7%).
import templateClosing from "../rules/ja/slop-template-closing.js";
import generalization from "../rules/ja/slop-generalization.js";
import normLeak from "../rules/ja/slop-norm-leak.js";
import abstractTriple from "../rules/ja/slop-abstract-triple.js";
import emptyFirstPerson from "../rules/ja/slop-empty-first-person.js";
import negationFrame from "../rules/ja/slop-negation-frame.js";
import clickbaitRhetoric from "../rules/ja/slop-clickbait-rhetoric.js";
import paragraphShape from "../rules/ja/slop-paragraph-shape.js";
import structure from "../rules/ja/slop-structure.js";
import flatLog from "../rules/ja/slop-flat-log.js";

export const rules = {
  "slop-template-closing": templateClosing,
  "slop-generalization": generalization,
  "slop-norm-leak": normLeak,
  "slop-abstract-triple": abstractTriple,
  "slop-empty-first-person": emptyFirstPerson,
  "slop-negation-frame": negationFrame,
  "slop-clickbait-rhetoric": clickbaitRhetoric,
  "slop-paragraph-shape": paragraphShape,
  "slop-structure": structure,
  "slop-flat-log": flatLog,
};

export const rulesConfig = Object.fromEntries(Object.keys(rules).map((k) => [k, true]));

export default { rules, rulesConfig };
