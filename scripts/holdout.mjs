// Hold-out validation for document-level thresholds (split by author/generator cluster).
// Splits human (human-old/new/others) and AI (ai-plain/ai-codex/ai-guided/ai-fixed) clusters 50/50
// deterministically, then evaluates train vs hold-out FP (human) and TP (AI) rates.
// usage: node scripts/holdout.mjs [results/ja/slop.files.json]
import fs from "node:fs";
import path from "node:path";

const input = process.argv[2] || "results/ja/slop.files.json";
const files = JSON.parse(fs.readFileSync(input, "utf8"));

const clusterOf = (f) => {
  const b = path.basename(f.file);
  if (f.group === "mizchi") return `mizchi:${f.cls}`;
  if (f.cls.startsWith("human-")) return `${f.cls}:${b.split("-")[0]}`;
  return `${f.cls}:${b.replace(/-?\d+\.md$/, "")}`;
};

const hash = (s) => [...s].reduce((h, c) => ((h * 31 + c.charCodeAt(0)) | 0), 7) >>> 0;
const splitByCluster = (list) => {
  const clusters = [...new Set(list.map(clusterOf))].sort((a, b) => hash(a) - hash(b));
  const trainSet = new Set(clusters.filter((_, i) => i % 2 === 0));
  return {
    train: list.filter((f) => trainSet.has(clusterOf(f))),
    holdout: list.filter((f) => !trainSet.has(clusterOf(f))),
    trainClusters: [...trainSet],
    holdoutClusters: clusters.filter((c) => !trainSet.has(c)),
  };
};

const humans = splitByCluster(files.filter((f) => f.cls.startsWith("human-")));
const ais = splitByCluster(files.filter((f) => ["ai-plain", "ai-codex", "ai-guided", "ai-fixed"].includes(f.cls)));

console.log(`Human split: train=${humans.train.length} (${humans.trainClusters.join(", ")}) | holdout=${humans.holdout.length} (${humans.holdoutClusters.join(", ")})`);
console.log(`AI split:    train=${ais.train.length} (${ais.trainClusters.join(", ")}) | holdout=${ais.holdout.length} (${ais.holdoutClusters.join(", ")})\n`);

const CHECKS = [
  { name: "one_sent_para_pct < 39", metric: "one_sent_para_pct", fn: (v) => v < 39 },
  { name: "sents_per_para > 2.0", metric: "sents_per_para", fn: (v) => v > 2.0 },
  { name: "sentence_cv < 0.35", metric: "sentence_cv", fn: (v) => v < 0.35 },
  { name: "section_len_cv < 0.25", metric: "section_len_cv", fn: (v) => v < 0.25 },
  { name: "section_len_cv < 0.30", metric: "section_len_cv", fn: (v) => v < 0.30 },
  { name: "neg_frame_pct >= 8", metric: "neg_frame_pct", fn: (v) => v >= 8 },
  { name: "clickbait_rhetoric_per_1k > 0", metric: "clickbait_rhetoric_per_1k", fn: (v) => v > 0 },
];

const rate = (list, m, fn) => {
  const valid = list.filter((f) => typeof f.metrics[m] === "number" && Number.isFinite(f.metrics[m]));
  if (!valid.length) return "-";
  const hit = valid.filter((f) => fn(f.metrics[m])).length;
  return `${hit}/${valid.length} (${((hit / valid.length) * 100).toFixed(1)}%)`;
};

console.log("| rule threshold | train FP (human) | holdout FP (human) | train TP (AI) | holdout TP (AI) |");
console.log("| --- | ---: | ---: | ---: | ---: |");
for (const c of CHECKS) {
  console.log(`| ${c.name} | ${rate(humans.train, c.metric, c.fn)} | ${rate(humans.holdout, c.metric, c.fn)} | ${rate(ais.train, c.metric, c.fn)} | ${rate(ais.holdout, c.metric, c.fn)} |`);
}
