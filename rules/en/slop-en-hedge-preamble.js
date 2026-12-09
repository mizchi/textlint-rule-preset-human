// Hedge preambles bolted onto claims (NW en.md preamble sweep)
import { dictionaryRule } from "../../lib/common.js";
export default dictionaryRule([
  { id: "worth-noting", re: /\b(It'?s|It is) (important|worth|crucial|essential) (to (note|remember|understand|recognize|mention)|noting|mentioning)\b/i, message: "hedge preamble: state the claim" },
  { id: "generally", re: /\b(Generally speaking|In many cases|From a broader perspective|It should be noted|One could argue|Arguably|That (being )?said|Ultimately|Needless to say|Of course),/i, message: "preamble" },
  { id: "keep-in-mind", re: /\b(Keep in mind that|Bear in mind that|Note that)\b/i, message: "preamble (often deletable)" },
]);
