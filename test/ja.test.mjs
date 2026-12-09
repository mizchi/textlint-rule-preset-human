// Behaviour tests: what a writer sees from `textlint --rulesdir rules`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

function lint(text, env = {}) {
  const r = spawnSync("pnpm", ["exec", "textlint", "-c", ".textlintrc.ja.json", "--rulesdir", "rules/ja", "--stdin", "--stdin-filename", "t.md", "-f", "json"], {
    input: text, encoding: "utf8", env: { ...process.env, ...env },
  });
  return JSON.parse(r.stdout)[0].messages.map((m) => `${m.ruleId}:${(m.message.match(/^\[([^\]]+)\]/) || [])[1]}`);
}
function fix(text) {
  const r = spawnSync("pnpm", ["exec", "textlint", "-c", ".textlintrc.ja.json", "--rulesdir", "rules/ja", "--stdin", "--stdin-filename", "t.md", "--fix", "--dry-run", "-f", "fixed-result"], { input: text, encoding: "utf8" });
  return r.stdout;
}

test("progress narration and template closing are flagged", () => {
  const ids = lint("本記事では TypeScript について解説します。\n\nいかがでしたでしょうか。\n");
  assert.ok(ids.includes("slop-doc-narration:hon-de-wa"));
  assert.ok(ids.includes("slop-doc-narration:ni-tsuite-kaisetsu"));
  assert.ok(ids.includes("slop-template-closing:ikaga"));
});

test("inline code never matches Japanese patterns", () => {
  assert.deepEqual(lint("`することができる` という関数名を見た。\n").filter((x) => x.includes("dekiru")), []);
});

test("することができる is autofixed to できる", () => {
  assert.match(fix("この関数は並列に実行することができます。\n"), /実行できます。/);
});

test("i-adjective + です is detected morphologically, na-adjective is not", () => {
  const ids = lint("この設定は難しいです。\n\nこの設定は重要です。\n");
  assert.equal(ids.filter((x) => x === "slop-i-adj-desu:adj-desu").length, 1);
});

test("template headings and bold-label bullets are flagged", () => {
  const ids = lint("# T\n\n## まとめ\n\n- **高速**: 速い\n");
  assert.ok(ids.includes("slop-heading:template"));
  assert.ok(ids.includes("slop-markup:bold-label"));
});

test("block paragraphs trip the paragraph-shape document check", () => {
  const para = "これは一文目です。これは二文目です。これは三文目です。\n\n";
  const ids = lint(para.repeat(6));
  assert.ok(ids.includes("slop-paragraph-shape:mean-sents"));
  assert.ok(ids.includes("slop-paragraph-shape:one-sent-ratio"));
});

test("metrics are emitted only in analysis mode", () => {
  const doc = "短い文。\n\n".repeat(12);
  assert.ok(!lint(doc).some((x) => x.includes("metric:")));
  assert.ok(lint(doc, { SLOP_METRICS: "1" }).some((x) => x.includes("metric:sents_per_para")));
});

test("empty first-person opinion is flagged, anchored opinion is not", () => {
  const ids = lint("自分はこの方式を選びます。\n\n自分は Prisma 2 を選びます。\n");
  assert.equal(ids.filter((x) => x === "slop-empty-first-person:empty-opinion").length, 1);
});

test("low material density is flagged on long abstract prose", () => {
  const ids = lint("この方式は保守性と拡張性を両立するので、多くの場面で役に立つ設計になっている。\n\n".repeat(30));
  assert.ok(ids.includes("slop-material-density:low-material"));
});

test("single negation contrast is allowed, clustered or dense negation frames are flagged", () => {
  const single = "これは設計上の選択であり、バグではない。\n\n" + "通常の説明文を書きます。\n\n".repeat(12);
  assert.equal(lint(single).filter((x) => x.startsWith("slop-negation-frame:")).length, 0);

  const dense = [
    "これは速度の問題であり、メモリ不足ではない。",
    "重要なのは最適化ではなく、設計の単純さである。",
    "すべての環境で起きるわけではない。",
    "単なる設定ミスであり、仕様の欠陥ではない。",
  ].join("\n\n") + "\n\n" + "通常の説明文を書きます。\n\n".repeat(8);
  const ids = lint(dense);
  assert.ok(ids.includes("slop-negation-frame:neg-frame-cluster"));
  assert.ok(ids.includes("slop-negation-frame:neg-frame-density"));
});

test("clickbait rhetoric patterns are flagged on repetition, clean human prose is not", () => {
  // False-positive-risk: natural lecture question or single emphatic sentence in human prose
  const cleanLecture = "では、三段ではどうでしょうか。こんなコードを書きましょう。\n\nだからこそ、手元で計測して確かめることが大事です。\n";
  assert.equal(lint(cleanLecture).filter((x) => x.startsWith("slop-clickbait-rhetoric:")).length, 0);

  const doc = [
    "そんな経験はありませんか？",
    "AIが手軽に文章を書ける時代になったからこそ、想像力が問われています。",
    "「使う側」から「わかる側」へ変えることが大切です。",
    "■ まとめのポイント",
  ].join("\n\n") + "\n";
  const ids = lint(doc);
  assert.ok(ids.includes("slop-clickbait-rhetoric:hook-question"));
  assert.ok(ids.includes("slop-clickbait-rhetoric:era-cliche"));
  assert.ok(ids.includes("slop-clickbait-rhetoric:reframe-arrow"));
  assert.ok(ids.includes("slop-clickbait-rhetoric:pseudo-heading"));
});

test("structure rule emits cohesion metrics without flagging slide-style horizontal rules", () => {
  const doc = [
    "## 節1\n\nこれはテストです。これは二つ目の文です。これは三つ目の文です。\n\n---",
    "## 節2\n\nこれは四つ目の文です。これは五つ目の文です。これは六つ目の文です。\n\n---",
    "## 節3\n\nこれは七つ目の文です。これは八つ目の文です。これは九つ目の文です。\n\n---",
    "## 節4\n\nこれは十個目の文です。",
  ].join("\n\n") + "\n";
  const ids = lint(doc, { SLOP_METRICS: "1" });
  assert.ok(!ids.includes("slop-structure:excess-hr"));
  assert.ok(ids.includes("slop-structure:metric:section_len_cv"));
  assert.ok(ids.includes("slop-structure:metric:topic_wa_repeat_pct"));
  assert.ok(ids.includes("slop-structure:metric:ending_entropy"));
});

test("flat-log flags long past-tense event lists without thought, clean narrative is not", () => {
  const clean = [
    "昨日テストを回した。エラーが出たので原因を調べた。",
    "設定が足りないと判断し、環境変数を足すことにした。",
    "これで通るはずだ。念のため再実行してみる。",
  ].join("\n\n") + "\n";
  assert.equal(lint(clean).filter((x) => x.startsWith("slop-flat-log:")).length, 0);

  const flat = Array.from({ length: 16 }, (_, i) => `敵${i + 1}に攻撃した。`).join("") + "\n";
  const ids = lint(flat);
  assert.ok(ids.includes("slop-flat-log:past-run"));
  assert.ok(ids.includes("slop-flat-log:flat-log"));
});
