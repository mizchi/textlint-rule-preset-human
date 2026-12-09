// 定型の締め (NW, slopscore ja_shimekukuri)
import { dictionaryRule } from "../../lib/common.js";
export default dictionaryRule([
  { id: "ikaga", re: /いかがでした(でしょう)?か/, message: "定型の締め" },
  { id: "sankou", re: /参考になれば|お役に立てれば|最後までお読み/, message: "定型の締め" },
  { id: "ijou", re: /以上、[^。]{0,30}(解説|紹介|説明|まとめ)(しました|でした)/, message: "要約で閉じる締め" },
  { id: "matome", re: /^(まとめると|要するに|総じて|全体として)、/, message: "総括の前置き" },
  { id: "kitai", re: /(今後の(発展|展開|動向)に(も)?(期待|注目)|ますます(重要|注目|発展))/, message: "期待で閉じる締め" },
  { id: "zehi", re: /ぜひ[^。]{0,20}(試して|活用して|導入を検討して)(みて)?(ください|みましょう)/, message: "読者への定型の勧め" },
]);
