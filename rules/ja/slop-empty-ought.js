// 空虚な当為 / 予告としての「重要なのは」 (NW, KS-T B5/B6)
import { dictionaryRule } from "../../lib/common.js";
export default dictionaryRule([
  { id: "ga-juuyou", re: /(こと|の)が(重要|大切|不可欠|肝要|鍵|求められ|必要不可欠)(です|だ|である|となり|になり|ます)/, message: "主語のない当為。誰が何をなぜ" },
  { id: "juuyou-nano-wa", re: /(重要|大切|大事)なのは/, message: "「重要なのは」で主張を予告している" },
  { id: "kotsu", re: /(ポイント|カギ|鍵)(となります|になります|です)。/, message: "空虚な要点宣言" },
  { id: "shimashou", re: /(しましょう|おきましょう|ましょう)。/, message: "読者への指図 (チュートリアル口調)" },
]);
