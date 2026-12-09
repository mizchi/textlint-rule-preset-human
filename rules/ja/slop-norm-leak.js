// 規範の装置名の漏出 (NW 漏出テスト, KS-C A1)
import { dictionaryRule } from "../../lib/common.js";
export default dictionaryRule([
  { id: "leak", re: /(答えの半分|残り半分|線を引く|緊張を(作|残|置)|伏線を回収|問いを(立て|置)て)/, message: "規範の装置を宣言している" },
  { id: "honne", re: /(正直に言うと|白状すれば|告白すると|ここだけの話)/, message: "告白の型 (多用すると装置に見える)" },
]);
