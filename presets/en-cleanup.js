// Low false-positive cleanup preset for English technical articles (CI / autofix safe).
import docNarration from "../rules/en/slop-en-doc-narration.js";
import templateClosing from "../rules/en/slop-en-template-closing.js";
import emptyOpeners from "../rules/en/slop-en-empty-openers.js";
import hedgePreamble from "../rules/en/slop-en-hedge-preamble.js";
import authority from "../rules/en/slop-en-authority.js";
import abstractTriple from "../rules/en/slop-en-abstract-triple.js";
import notJust from "../rules/en/slop-en-not-just.js";
import corporateVerbs from "../rules/en/slop-en-corporate-verbs.js";
import styleWords from "../rules/en/slop-en-style-words.js";
import emptyFirstPerson from "../rules/en/slop-en-empty-first-person.js";

export const rules = {
  "slop-en-doc-narration": docNarration,
  "slop-en-template-closing": templateClosing,
  "slop-en-empty-openers": emptyOpeners,
  "slop-en-hedge-preamble": hedgePreamble,
  "slop-en-authority": authority,
  "slop-en-abstract-triple": abstractTriple,
  "slop-en-not-just": notJust,
  "slop-en-corporate-verbs": corporateVerbs,
  "slop-en-style-words": styleWords,
  "slop-en-empty-first-person": emptyFirstPerson,
};

export const rulesConfig = Object.fromEntries(Object.keys(rules).map((k) => [k, true]));

export default { rules, rulesConfig };
