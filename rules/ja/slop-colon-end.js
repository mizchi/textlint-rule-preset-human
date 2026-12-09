// 英語直訳のコロン (NW)
import { dictionaryRule } from "../../lib/common.js";
export default dictionaryRule([
  { id: "colon", re: /[^\s_]{2}[：:]\s*$/m, message: "文末コロン。「〜はこれ。」で足りる" },
]);
