// 空虚な強調・形容 (NW ja_kyocho, KS-T B6)
import { dictionaryRule } from "../../lib/common.js";
export default dictionaryRule([
  { id: "hype", re: /(画期的|革新的|飛躍的|劇的(な|に)|シームレス|驚くほど|圧倒的(な|に))/, message: "空虚な強調" },
  { id: "abstract-adj", re: /(包括的|多角的|総合的|核心的|根本的な|鍵となる|多岐にわたる|幅広い)/, message: "中身のない抽象形容" },
  { id: "intensifier", re: /(非常に|極めて|大いに|大幅に)/, message: "中身のない強調副詞。数値で置換" },
  { id: "power-adj", re: /(強力な|柔軟な|効率的な|堅牢な|直感的な|モダンな)/, message: "評価形容詞。根拠の数値か比較対象を" },
  { id: "buzz-katakana", re: /(ソリューション|エコシステム|ベストプラクティス|スケーラブル|ロバスト|パラダイム|シナジー|ユースケースに応じ)/, message: "バズワード" },
]);
