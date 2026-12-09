// Rare "style words" that rose sharply in post-2022 machine prose (NW en.md AI-smell table, slopscore EN style_words)
import { dictionaryRule } from "../../lib/common.js";
export default dictionaryRule([
  { id: "style-word", re: /\b(delv\w+|tapestry|underscor\w+|realm|nuanced|multifaceted|pivotal|seamless\w*|holistic|paradigm|synerg\w+|myriad|plethora|testament|beacon|cornerstone|intricate|profound\w*|meticulous\w*|vibrant|bustling|ever-(evolving|changing)|game-chang\w+|cutting-edge|treasure trove|deep dive|robust)\b/i, message: "style vocabulary: delete or replace with a number" },
  { id: "unlock", re: /\b(unlock\w*|harness\w*|elevate\w*|empower\w*|supercharge\w*) (the|your|its)\b/i, message: "hype verb" },
  { id: "landscape", re: /\b(landscape|ecosystem|journey) of\b/i, message: "abstract container noun" },
]);
