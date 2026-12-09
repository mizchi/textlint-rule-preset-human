// 抽象名詞の三点セット (NW B4 / calibration finding 3: 具体名詞の列挙は除外したい)
import { dictionaryRule } from "../../lib/common.js";
const A = "[一-龥ァ-ヶー]{1,8}(性|力|化|感|度|さ)";
export default dictionaryRule([
  { id: "triple", re: new RegExp(`${A}、${A}、(そして|および|や)?${A}`), message: "抽象的な三点列挙" },
]);
