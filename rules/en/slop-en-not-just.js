// "not just X, but Y" contrast frame (NW en.md)
import { dictionaryRule } from "../../lib/common.js";
export default dictionaryRule([
  { id: "not-just", re: /\bnot (just|only|merely) [\w \-',]{2,40}?,?\s+but( also)? /i, message: "not-just-X-but-Y: pick one or state both plainly" },
  { id: "isnt-just", re: /\bisn'?t (just|only) [\w \-',]{2,40}?[,;—-]\s+it'?s /i, message: "isn't-just-X-it's-Y" },
  { id: "more-than", re: /\bmore than (just )?(a|an) [\w \-']{2,30}?[;,—-]\s+it'?s/i, message: "more-than-just frame" },
]);
