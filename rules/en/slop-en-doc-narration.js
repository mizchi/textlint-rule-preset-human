// Sentences that update the document instead of the situation (NW en.md axis)
import { dictionaryRule } from "../../lib/common.js";
export default dictionaryRule([
  { id: "in-this", re: /\bIn this (article|post|guide|tutorial|section|blog post),? (we|I)('ll| will| are going to)\b/i, message: "agenda sentence" },
  { id: "this-article", re: /\bThis (article|post|guide|tutorial) (will )?(explores?|covers?|walks? you through|shows? you|dives? into)\b/i, message: "agenda sentence" },
  { id: "lets", re: /\bLet'?s (dive|jump|get started|take a (closer )?look|explore|break (it|this) down|walk through|get our hands dirty)\b/i, message: "progress narration" },
  { id: "having", re: /\b(Having covered|Now that we('ve| have) (covered|seen|set up|looked at)|As (we|I) (mentioned|discussed|saw) (above|earlier|before))\b/i, message: "progress narration" },
  { id: "next-section", re: /\bIn the (next|following|previous) (section|part|chapter)\b/i, message: "cross-section narration" },
  { id: "without-further", re: /\b(without further ado|first things first)\b/i, message: "filler transition" },
]);
