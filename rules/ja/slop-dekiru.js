// 冗長な丁寧表現 (NW ja_dekimasu) — fixable
import { dictionaryRule } from "../../lib/common.js";
export default dictionaryRule([
  { id: "suru-koto-ga-dekiru", re: /することができ/, message: "「できる」で足りる", fix: () => "でき" },
  { id: "koto-ga-kanou", re: /ことが可能(です|だ|である|となります|になります)/, message: "「できる」で足りる" },
  { id: "okonau", re: /を行(う|います|いました|なう)/, message: "「〜を行う」は動詞化できる" },
]);
