// 翻訳調・擬人化・空虚な動詞 (KS-T B6/B7)
import { dictionaryRule } from "../../lib/common.js";
export default dictionaryRule([
  { id: "empty-verb", re: /(掘り下げ|深掘り|言語化|紐解|探求|探究)/, message: "空虚な動詞" },
  { id: "ni-oite", re: /において/, message: "「において」(新情報が無ければ削る)" },
  { id: "kanten", re: /の(観点|側面|視点)から/, message: "「〜の観点から」" },
  { id: "personify", re: /(モデル|データ|コード|ツール|AI|システム|ライブラリ|フレームワーク)(は|が)[^。、]{0,8}(知って|語っ|語る|求め|望ん|理解して)/, message: "無生物主語の擬人化" },
  { id: "eigo-metaphor", re: /(問い|問題|余地)(は|が)開かれ|が露出(する|し)|に住んで|を運ぶ/, message: "英語慣用の直訳比喩" },
  { id: "colloquial", re: /(効く|刺さる|筋がいい|筋が良い)/, message: "話し言葉 (KS-T。mizchi 文体とは衝突する)" },
]);
