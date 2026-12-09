// Low false-positive cleanup preset for Japanese technical articles (CI / autofix safe).
// Selected from rules with <= 5% false-positive rate on 51 human articles (scripts/fp-audit.mjs).
import docNarration from "../rules/ja/slop-doc-narration.js";
import templateClosing from "../rules/ja/slop-template-closing.js";
import generalization from "../rules/ja/slop-generalization.js";
import normLeak from "../rules/ja/slop-norm-leak.js";
import abstractTriple from "../rules/ja/slop-abstract-triple.js";
import emptyFirstPerson from "../rules/ja/slop-empty-first-person.js";
import negationFrame from "../rules/ja/slop-negation-frame.js";
import clickbaitRhetoric from "../rules/ja/slop-clickbait-rhetoric.js";
import dekiru from "../rules/ja/slop-dekiru.js";

export const rules = {
  "slop-doc-narration": docNarration,
  "slop-template-closing": templateClosing,
  "slop-generalization": generalization,
  "slop-norm-leak": normLeak,
  "slop-abstract-triple": abstractTriple,
  "slop-empty-first-person": emptyFirstPerson,
  "slop-negation-frame": negationFrame,
  "slop-clickbait-rhetoric": clickbaitRhetoric,
  "slop-dekiru": dekiru,
};

export const rulesConfig = Object.fromEntries(Object.keys(rules).map((k) => [k, true]));

export default { rules, rulesConfig };
