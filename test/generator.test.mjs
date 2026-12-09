import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildProfile } from "../generator/profile.mjs";
import { renderJevJudge, renderPresetModule, renderPrompt, renderSkill } from "../generator/build-style.mjs";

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

test("reference styles (mizchi, pulp-playlog) render valid prompts, presets, Jev judges, and SKILL.md", () => {
  for (const id of ["mizchi", "pulp-playlog"]) {
    const dir = path.resolve("generator/styles", id);
    const style = JSON.parse(fs.readFileSync(path.join(dir, "style.json"), "utf8"));

    const md = renderPrompt(style);
    assert.match(md, /# Style Prompt:/);
    assert.match(md, /```markdown/);

    const mod = renderPresetModule(style);
    assert.match(mod, /export const rules = \{/);
    assert.match(mod, /export const rulesConfig = \{/);

    const judge = renderJevJudge(style);
    assert.equal(judge.style_id, id);
    assert.ok(Array.isArray(judge.questions) && judge.questions.length >= 3);
    for (const q of judge.questions) {
      assert.ok(q.type === "score" || q.type === "noul", `invalid question type: ${q.type}`);
    }
    assert.ok(judge.decision_output_schema?.properties?.scores);
    assert.ok(judge.decision_output_schema?.properties?.flags);
    assert.ok(judge.decision_output_schema?.properties?.locations);

    const skill = renderSkill(style);
    assert.match(skill, /^---\nname: style-/);
    assert.match(skill, /description: "/);
    assert.ok(skill.includes(`\n# ${style.title}\n`), "SKILL.md heading should match style.title once");
    assert.ok(skill.includes("jev-judge.json"));
    assert.ok(skill.includes(style.preset.exportPath));

    const diskJudge = JSON.parse(fs.readFileSync(path.join(dir, "jev-judge.json"), "utf8"));
    assert.deepEqual(diskJudge, judge);

    const diskSkill = fs.readFileSync(path.join(dir, "SKILL.md"), "utf8");
    assert.equal(diskSkill, skill);
  }
});
