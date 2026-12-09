// Behaviour tests for rules/en: what a writer sees from textlint.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const ARGS = ["exec", "textlint", "-c", ".textlintrc.en.json", "--rulesdir", "rules/en", "--stdin", "--stdin-filename", "t.md"];
function lint(text, env = {}) {
  const r = spawnSync("pnpm", [...ARGS, "-f", "json"], { input: text, encoding: "utf8", env: { ...process.env, ...env } });
  return JSON.parse(r.stdout)[0].messages.map((m) => `${m.ruleId}:${(m.message.match(/^\[([^\]]+)\]/) || [])[1]}`);
}
const fix = (text) => spawnSync("pnpm", [...ARGS, "--fix", "--dry-run", "-f", "fixed-result"], { input: text, encoding: "utf8" }).stdout;

test("agenda sentences, preambles and template closings are flagged", () => {
  const ids = lint("In this article, we will explore caching.\n\nIt's important to note that caches can be stale.\n\nIn conclusion, caching is hard.\n");
  assert.ok(ids.includes("slop-en-doc-narration:in-this"));
  assert.ok(ids.includes("slop-en-hedge-preamble:worth-noting"));
  assert.ok(ids.includes("slop-en-template-closing:in-conclusion"));
});

test("utilize is autofixed to use, keeping case", () => {
  const out = fix("We utilize Redis. Utilizing it was easy.\n");
  assert.match(out, /We use Redis\. Using it was easy\./);
});

test("abstract triples are flagged, concrete enumerations are not", () => {
  const ids = lint("It needs verification, accountability, and transparency.\n\nWe count LOC, commits, and PRs.\n");
  assert.equal(ids.filter((x) => x === "slop-en-abstract-triple:triple").length, 1);
});

test("template headings are flagged", () => {
  const ids = lint("# Title\n\n## Key Takeaways\n\ntext.\n");
  assert.ok(ids.includes("slop-en-heading:template"));
});

test("empty first-person opinion is flagged, anchored one is not", () => {
  const ids = lint("I think this approach works well.\n\nI think Postgres 16 handles this better.\n");
  assert.equal(ids.filter((x) => x === "slop-en-empty-first-person:empty-opinion").length, 1);
});

test("inline code never matches English patterns", () => {
  assert.deepEqual(lint("Call `leverage()` first.\n").filter((x) => x.includes("corporate")), []);
});

test("uniform sentence lengths trip low-cv; metrics only in analysis mode", () => {
  const doc = "This sentence has exactly seven words in it.\n\n".repeat(12);
  assert.ok(lint(doc).includes("slop-en-rhythm:low-cv"));
  assert.ok(!lint(doc).some((x) => x.includes("metric:")));
  assert.ok(lint(doc, { SLOP_METRICS: "1" }).some((x) => x.includes("metric:sentence_cv")));
});
