// 根拠なき緩和・受け身の推量 (KS-T B6, NW subjectivity)
import { dictionaryRule } from "../../lib/common.js";
export default dictionaryRule([
  { id: "ieru", re: /と言える(でしょう|だろう)|と言えます/, message: "「と言えるでしょう」型の緩和" },
  { id: "kangaerareru", re: /と考えられ(ます|る)/, message: "主体のない推量 (誰が考えている?)" },
  { id: "kamo", re: /かもしれません/, message: "敬体の緩和 (根拠なしなら削る)" },
]);
