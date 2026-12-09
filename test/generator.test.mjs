import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildProfile } from "../generator/profile.mjs";
import { renderPresetModule, renderPrompt } from "../generator/build-style.mjs";

test("buildProfile computes per-rule FP/TP and separates good vs bad samples", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gen-prof-"));
  const goodFile = path.join(tmp, "good.md");
  const badFile = path.join(tmp, "bad.md");
  try {
    fs.writeFileSync(
      goodFile,
      [
        "棚卸し的な記事です。",
        "## 作ったもの",
        "Deno と PGlite で動く小さなツールを作ったのだが、手数が少ないのでかなり扱いやすい。",
        "SQLite は見送った。今のところ ORM のアダプタが皆無だからだ。",
        "またすぐ変わると思います。",
      ].join("\n\n") + "\n"
    );
    fs.writeFileSync(
      badFile,
      [
        "本記事ではツールについて解説します。",
        "そんな経験はありませんか？AI時代になったからこそ、想像力が問われています。",
        "これは一文目の説明です。これは二文目の説明です。これは三文目の説明です。",
        "いかがでしたでしょうか。",
      ].join("\n\n") + "\n"
    );
    const prof = buildProfile({ goodFiles: [goodFile], badFiles: [badFile], lang: "ja", maxFp: 0.05 });
    assert.equal(prof.counts.good, 1);
    assert.equal(prof.counts.bad, 1);
    assert.ok(prof.recommendedRules.includes("slop-template-closing"));
    assert.ok(prof.recommendedRules.includes("slop-clickbait-rhetoric"));
    assert.equal(prof.ruleStats["slop-clickbait-rhetoric"].fpRate, 0);
    assert.equal(prof.ruleStats["slop-clickbait-rhetoric"].tpRate, 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("reference styles (mizchi, pulp-playlog) render valid prompts and preset modules", () => {
  for (const id of ["mizchi", "pulp-playlog"]) {
    const style = JSON.parse(fs.readFileSync(path.resolve("generator/styles", id, "style.json"), "utf8"));
    const md = renderPrompt(style);
    assert.match(md, /# Style Prompt:/);
    assert.match(md, /```markdown/);

    const mod = renderPresetModule(style);
    assert.match(mod, /export const rules = \{/);
    assert.match(mod, /export const rulesConfig = \{/);
  }
});
