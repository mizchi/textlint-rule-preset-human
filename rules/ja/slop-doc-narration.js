// 進行実況 / 文書を更新する文 (NW axis, KS-C A1/A7, KS-T B6)
import { dictionaryRule } from "../../lib/common.js";
export default dictionaryRule([
  { id: "hon-de-wa", re: /本(記事|章|節|稿|書|エントリ)では/, message: "文書の範囲宣言" },
  { id: "zen-ji-sho", re: /(前|次|以下の)(章|節|項|セクション)(では|で)/, message: "章をまたぐ進行実況" },
  { id: "koko-made", re: /ここ(まで|から)(で|は|では)?[^。]{0,24}(見て|述べ|説明し|解説し|紹介し|扱っ|確認し)(き|ま|た)/, message: "ここまで/ここからの実況" },
  { id: "miteiki", re: /(見て|確認して|解説して|紹介して|説明して)(いき|ゆき)(ましょう|ます|たい)/, message: "「〜していきます」型の予告" },
  { id: "ni-tsuite-kaisetsu", re: /について(解説|説明|紹介|まとめ)(します|していきます|しました)/, message: "「〜について解説します」" },
  { id: "soredewa", re: /^(それでは|では|さて)、?[^。]{0,20}(見て|始め|進め|入り)/, message: "場面転換の実況" },
  { id: "shou-kai-shimasu", re: /(を|して|ので)紹介します/, message: "「紹介します」(mizchi 頻出のため gap 確認用)" },
]);
