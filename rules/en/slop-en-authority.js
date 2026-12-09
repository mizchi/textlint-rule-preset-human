// Uncited authority and pseudo-wisdom (NW en.md / slopscore EN fake_authority, pseudo_wisdom)
import { dictionaryRule } from "../../lib/common.js";
export default dictionaryRule([
  { id: "studies", re: /\b(studies have shown|research (has )?shows?|experts? (say|agree|believe|note)|it is (widely )?(known|believed|accepted)|many (developers|people|teams) (believe|agree|find)|industry leaders|according to (some|many) )/i, message: "uncited authority: name the source or own the claim" },
  { id: "wisdom", re: /\b(At the end of the day|When all is said and done|there'?s no one-size-fits-all|the possibilities are endless|only time will tell|the sky is the limit)\b/i, message: "pseudo-wisdom" },
  { id: "balance", re: /\b(strike|find) the right balance\b|\bthe key is (to )?(find|strike|choose|understand)\b/i, message: "balance closing: say which side you are on" },
  { id: "depends", re: /\b(it (all )?depends on your (use case|needs|requirements)|choose the right tool for the job)\b/i, message: "judgement handed back to the reader" },
]);
