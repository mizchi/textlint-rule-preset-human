// Empty openers (NW en.md / slopscore EN empty_openers)
import { dictionaryRule } from "../../lib/common.js";
export default dictionaryRule([
  { id: "todays", re: /\bIn today'?s (fast-paced|digital|modern|ever-changing|competitive|rapidly evolving)\b/i, message: "empty opener: start at the claim" },
  { id: "world-of", re: /\bIn the (world|realm|era|age) of\b/i, message: "empty opener" },
  { id: "continues", re: /\bAs (technology|AI|the industry|software development) continues to\b/i, message: "empty opener" },
  { id: "cliche", re: /\b(Gone are the days|It'?s no secret that|In an age where|Picture this|Imagine a world)\b/i, message: "empty opener" },
  { id: "ever-wondered", re: /\b(Have you ever wondered|Are you tired of|Ever found yourself)\b/i, message: "rhetorical hook" },
]);
