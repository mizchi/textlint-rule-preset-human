// Audit false positives on human corpora (human-old, human-new, human-others).
// usage: node scripts/fp-audit.mjs results/ja/slop.json [rule-filter-regex]
import fs from "node:fs";
import path from "node:path";

const [, , input = "results/ja/slop.json", filterArg = "slop-(negation-frame|note-rhetoric|structure)"] = process.argv;
const filterRe = new RegExp(filterArg);
const results = JSON.parse(fs.readFileSync(input, "utf8"));

const humanFiles = results.filter((r) => path.basename(path.dirname(r.filePath)).startsWith("human-"));
const byCls = {};
for (const r of humanFiles) {
  const cls = path.basename(path.dirname(r.filePath));
  (byCls[cls] ||= []).push(r);
}

console.log(`Human corpus audit: ${humanFiles.length} files (${Object.entries(byCls).map(([k, v]) => `${k}=${v.length}`).join(", ")})\n`);

// 1. Summary table of all rules on human corpora
const ruleHits = {};
const ruleDocs = {};
for (const r of humanFiles) {
  const seenInDoc = new Set();
  for (const m of r.messages) {
    if (m.message.startsWith("[metric:")) continue;
    const sub = (m.message.match(/^\[([^\]]+)\]/) || [, "*"])[1];
    const key = `${m.ruleId}:${sub}`;
    ruleHits[key] = (ruleHits[key] || 0) + 1;
    seenInDoc.add(key);
  }
  for (const k of seenInDoc) ruleDocs[k] = (ruleDocs[k] || 0) + 1;
}

console.log("### False-positive summary on all human corpora (sorted by doc hit rate)\n");
console.log("| rule:pattern | docs hit | doc rate | total hits |");
console.log("| --- | ---: | ---: | ---: |");
for (const [k, docs] of Object.entries(ruleDocs).sort((a, b) => b[1] - a[1] || ruleHits[b[0]] - ruleHits[a[0]])) {
  const pct = ((docs / humanFiles.length) * 100).toFixed(1);
  console.log(`| ${k} | ${docs}/${humanFiles.length} | ${pct}% | ${ruleHits[k]} |`);
}

// 2. Detailed match dump for filtered rules
console.log(`\n### Detailed hits matching /${filterArg}/\n`);
let detailCount = 0;
for (const r of humanFiles) {
  const rel = path.relative(process.cwd(), r.filePath);
  const lines = fs.readFileSync(r.filePath, "utf8").split("\n");
  for (const m of r.messages) {
    if (m.message.startsWith("[metric:")) continue;
    if (!filterRe.test(m.ruleId)) continue;
    detailCount++;
    const lineText = (lines[(m.line || 1) - 1] || "").trim().slice(0, 120);
    console.log(`- ${rel}:${m.line} [${m.ruleId}] ${m.message}`);
    if (lineText) console.log(`  > ${lineText}`);
  }
}
if (detailCount === 0) console.log("(no hits)");
