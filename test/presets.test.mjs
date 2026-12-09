// Preset tests: verify ja-cleanup and ja-diagnostics preset structure and runtime boundary.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import cleanupPreset from "../presets/ja-cleanup.js";
import diagnosticsPreset from "../presets/ja-diagnostics.js";
import playlogPulpPreset from "../presets/ja-playlog-pulp.js";
import mizchiPreset from "../presets/ja-mizchi.js";
import enCleanupPreset from "../presets/en-cleanup.js";
import enDiagnosticsPreset from "../presets/en-diagnostics.js";

function lintWithPreset(preset, text, presetFile) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "textlint-preset-"));
  const presetAbs = path.resolve(presetFile);
  try {
    fs.writeFileSync(path.join(tmpDir, "package.json"), '{"type":"module"}\n');
    for (const r of Object.keys(preset.rules)) {
      fs.writeFileSync(
        path.join(tmpDir, `${r}.js`),
        `import p from ${JSON.stringify(presetAbs)};\nexport default p.rules[${JSON.stringify(r)}];\n`
      );
    }
    const r = spawnSync("pnpm", ["exec", "textlint", "--no-textlintrc", "--rulesdir", tmpDir, "--stdin", "--stdin-filename", "t.md", "-f", "json"], {
      input: text, encoding: "utf8",
    });
    return JSON.parse(r.stdout)[0].messages.map((m) => `${m.ruleId}:${(m.message.match(/^\[([^\]]+)\]/) || [])[1]}`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

test("presets export valid textlint rule maps with cleanup as a strict subset of diagnostics", () => {
  const cleanKeys = Object.keys(cleanupPreset.rules);
  const diagKeys = Object.keys(diagnosticsPreset.rules);
  assert.ok(cleanKeys.length >= 8);
  assert.ok(diagKeys.length > cleanKeys.length);
  for (const k of cleanKeys) {
    assert.ok(diagKeys.includes(k), `${k} should be in diagnostics preset`);
    const mod = cleanupPreset.rules[k];
    assert.ok(typeof mod === "function" || (mod && typeof mod.linter === "function"), `${k} must be a valid rule`);
  }
});

test("ja-cleanup flags surface slop without firing structural advisory rules", () => {
  const uniformDoc = [
    "## 節1\n\n本記事では概要を解説します。これは二文目の説明です。これは三文目の説明です。",
    "## 節2\n\nこれは四文目の説明です。これは五文目の説明です。これは六文目の説明です。",
    "## 節3\n\nこれは七文目の説明です。これは八文目の説明です。これは九文目の説明です。",
    "## 節4\n\nこれは十文目の説明です。これは十一文目の説明です。いかがでしたでしょうか。",
  ].join("\n\n") + "\n";

  const cleanupIds = lintWithPreset(cleanupPreset, uniformDoc, "presets/ja-cleanup.js");
  assert.ok(cleanupIds.includes("slop-doc-narration:hon-de-wa"));
  assert.ok(cleanupIds.includes("slop-template-closing:ikaga"));
  assert.ok(!cleanupIds.some((id) => id.startsWith("slop-paragraph-shape:") || id.startsWith("slop-structure:")));

  const diagIds = lintWithPreset(diagnosticsPreset, uniformDoc, "presets/ja-diagnostics.js");
  assert.ok(diagIds.includes("slop-structure:low-section-cv"));
});

test("en-cleanup and en-diagnostics presets preserve cleanup vs diagnostics boundary", () => {
  const cleanKeys = Object.keys(enCleanupPreset.rules);
  const diagKeys = Object.keys(enDiagnosticsPreset.rules);
  assert.ok(cleanKeys.length >= 8);
  assert.ok(diagKeys.length > cleanKeys.length);
  for (const k of cleanKeys) assert.ok(diagKeys.includes(k));

  const doc = "In this article, we will explore caching and utilize a robust approach.\n\n" +
    "The system processes each request in a predictable way. ".repeat(14) + "\n";
  const cleanIds = lintWithPreset(enCleanupPreset, doc, "presets/en-cleanup.js");
  assert.ok(cleanIds.includes("slop-en-doc-narration:in-this"));
  assert.ok(cleanIds.includes("slop-en-corporate-verbs:utilize"));
  assert.ok(!cleanIds.some((id) => id.startsWith("slop-en-rhythm:")));

  const diagIds = lintWithPreset(enDiagnosticsPreset, doc, "presets/en-diagnostics.js");
  assert.ok(diagIds.includes("slop-en-rhythm:low-cv"));
});

test("ja-playlog-pulp enforces stricter flat-log (4 past runs) while allowing pulp voice", () => {
  // 4 consecutive past-tense events: trips ja-playlog-pulp (maxPastRun=4), not default ja-diagnostics (maxPastRun=6)
  const fourPast = "扉を開けた。敵が出た。矢を撃った。倒した。\n";
  const pulpHitIds = lintWithPreset(playlogPulpPreset, fourPast, "presets/ja-playlog-pulp.js");
  assert.ok(pulpHitIds.includes("slop-flat-log:past-run"));
  const defaultHitIds = lintWithPreset(diagnosticsPreset, fourPast, "presets/ja-diagnostics.js");
  assert.ok(!defaultHitIds.includes("slop-flat-log:past-run"));

  // Pulp voice with intentional exaggeration, colloquialism, and story heading should not trigger false positives
  const pulpVoice = [
    "## ついに俺はこの階を完全に理解した",
    "圧倒的に効く一撃だった。この瞬間、俺は地下5階の支配者になった気分だ。",
    "もっとも、その1ターン後に虫の息の犬に空振りして顔面蒼白になるのだが。",
  ].join("\n\n") + "\n";
  assert.deepEqual(lintWithPreset(playlogPulpPreset, pulpVoice, "presets/ja-playlog-pulp.js"), []);
});

test("ja-mizchi allows natural mizchi prose while flagging AI block paragraphs and bold-label lists", () => {
  const mizchiSample = [
    "棚卸し的な記事です。",
    "## 作ったもの",
    "Deno と PGlite で動く小さなツールを雑に作ったのだが、セットアップの手数が一番少ないのでかなり効く。",
    "SQLite は見送った。今のところ ORM のアダプタが皆無なので取り回しが難しい。",
    "またすぐ変わると思います。",
  ].join("\n\n") + "\n";
  assert.deepEqual(lintWithPreset(mizchiPreset, mizchiSample, "presets/ja-mizchi.js"), []);

  const aiBlock = ("これは一文目の説明です。これは二文目の説明です。これは三文目の説明です。\n\n").repeat(6) + "いかがでしたでしょうか。\n";
  const ids = lintWithPreset(mizchiPreset, aiBlock, "presets/ja-mizchi.js");
  assert.ok(ids.includes("slop-paragraph-shape:one-sent-ratio"));
  assert.ok(ids.includes("slop-template-closing:ikaga"));
});

test("textlint resolves subpath presets (@mizchi/preset-human/mizchi and /pulp-playlog)", () => {
  const repo = process.cwd();
  const bin = path.join(repo, "node_modules/.bin/textlint");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "textlint-subpath-"));
  try {
    const nm = path.join(tmp, "node_modules", "@mizchi");
    fs.mkdirSync(nm, { recursive: true });
    fs.symlinkSync(repo, path.join(nm, "textlint-rule-preset-human"));
    const mdPath = path.join(tmp, "sample.md");
    fs.writeFileSync(mdPath, "扉を開けた。敵が出た。矢を撃った。倒した。\n\nいかがでしたでしょうか。\n");

    for (const [presetKey, expectedRule] of [
      ["@mizchi/preset-human/mizchi", "slop-template-closing"],
      ["@mizchi/textlint-rule-preset-human/mizchi", "slop-template-closing"],
      ["@mizchi/preset-human/pulp-playlog", "slop-flat-log"],
      ["@mizchi/textlint-rule-preset-human/pulp-playlog", "slop-flat-log"],
    ]) {
      const rcPath = path.join(tmp, ".textlintrc.json");
      fs.writeFileSync(rcPath, JSON.stringify({ rules: { [presetKey]: true } }));
      const r = spawnSync(
        bin,
        ["--rules-base-directory", path.join(tmp, "node_modules"), "-c", rcPath, "-f", "json", mdPath],
        { cwd: tmp, encoding: "utf8" }
      );
      const parsed = JSON.parse(r.stdout);
      const ruleIds = parsed[0].messages.map((m) => m.ruleId);
      assert.ok(
        ruleIds.some((id) => id.endsWith(`/${expectedRule}`)),
        `expected ${expectedRule} from ${presetKey}, got: ${JSON.stringify(ruleIds)}`
      );
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
