// Balanced triple of abstract nouns (NW en.md: only abstract triples are a tell; concrete enumerations are fine)
import { dictionaryRule } from "../../lib/common.js";
const A = "[a-z]+(?:ity|ness|tion|sion|ment|ism|ance|ence|ancy|ency|ability|ibility)";
export default dictionaryRule([
  { id: "triple", re: new RegExp(`\\b${A}, ${A},? and ${A}\\b`, "i"), message: "abstract triple: name the concrete things" },
]);
