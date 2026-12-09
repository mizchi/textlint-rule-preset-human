// Aggregate textlint JSON output into per-signal gap tables.
// usage: SLOP_METRICS=1 textlint ... -f json > results/x.json; node scripts/analyze.mjs results/x.json [--lang ja|en] [--files] [--ci]
// Rates are per 10k prose chars (ja) or per 1k prose words (en).
//
// AUC columns are P(value in AI class > value in reference human class); 0.5 = no separation,
// near 0 or 1 = separates (direction matters: <0.5 means AI is LOWER).
import fs from "node:fs";
import path from "node:path";
import { proseChars, proseWords } from "../lib/prose.js";

const [, , input, ...flags] = process.argv;
const results = JSON.parse(fs.readFileSync(input, "utf8"));
const LANG = flags.includes("--lang") ? flags[flags.indexOf("--lang") + 1] : "ja";
const UNIT = LANG === "en" ? { count: proseWords, per: 1000, label: "1k prose words" } : { count: proseChars, per: 10000, label: "10k prose chars" };


const GROUP = { "human-old": "mizchi", "human-new": "mizchi", "human-others": "others", "human-popular": "popular" };
const files = results.map((r) => {
  const counts = {}, metrics = {}, rules = {};
  for (const m of r.messages) {
    const mm = m.message.match(/^\[metric:([^\]]+)\]\s+(\S+)/);
    if (mm) { metrics[mm[1]] = Number(mm[2]); continue; }
    const sub = (m.message.match(/^\[([^\]]+)\]/) || [, "*"])[1];
    const rule = m.ruleId.replace(/^slop-(en-)?/, "");
    counts[`${rule}:${sub}`] = (counts[`${rule}:${sub}`] || 0) + 1;
    rules[rule] = (rules[rule] || 0) + 1;
  }
  const cls = path.basename(path.dirname(r.filePath));
  return { file: path.relative(process.cwd(), r.filePath), cls, group: GROUP[cls] || cls, chars: UNIT.count(fs.readFileSync(r.filePath, "utf8")), counts, metrics, rules };
});

const DOC_FLAG = /:(mean-sents|one-sent-ratio|low-cv|firsthand-ratio|low-material|neg-frame-density|low-section-cv|flat-log)$/;
const auc = (pos, neg) => {
  pos = pos.filter((x) => !Number.isNaN(x)); neg = neg.filter((x) => !Number.isNaN(x));
  if (!pos.length || !neg.length) return NaN;
  let s = 0;
  for (const p of pos) for (const n of neg) s += p > n ? 1 : p === n ? 0.5 : 0;
  return s / (pos.length * neg.length);
};
const mean = (xs) => { xs = xs.filter((x) => !Number.isNaN(x)); return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN; };
const fmt = (x) => (Number.isNaN(x) ? "-" : Math.abs(x) >= 10 ? x.toFixed(1) : x.toFixed(2));

const order = ["human-old", "human-new", "human-others", "human-popular", "ai-plain", "ai-codex", "ai-guided", "ai-material", "ai-fixed", "fixtures", "note-recent"];
const classes = [...new Set(files.map((f) => f.cls))].sort((a, b) => (order.indexOf(a) + 99 * (order.indexOf(a) < 0)) - (order.indexOf(b) + 99 * (order.indexOf(b) < 0)));
const by = (c) => files.filter((f) => f.cls === c);
const grp = (g) => files.filter((f) => f.group === g);
const aiCls = classes.filter((c) => !c.startsWith("human"));
// Human reference groups present in this corpus, in a fixed order (mizchi, others, popular).
const REFS = ["mizchi", "others", "popular"].filter((g) => grp(g).length);

function table(title, keys, val) {
  const cols = [
    ...classes.map((c) => ({ h: `${c} (${by(c).length})`, f: (k) => fmt(mean(by(c).map((x) => val(x, k)))) })),
    { h: "AUC others>mizchi", f: (k) => fmt(auc(grp("others").map((x) => val(x, k)), grp("mizchi").map((x) => val(x, k)))) },
    ...aiCls.flatMap((c) => REFS.map((g) => ({ h: `AUC ${c}>${g}`, f: (k) => fmt(auc(by(c).map((x) => val(x, k)), grp(g).map((x) => val(x, k)))) }))),
  ].filter((c) => !(c.h === "AUC others>mizchi" && (!grp("mizchi").length || !grp("others").length)));
  const sep = (k) => Math.abs(auc(by("ai-plain").map((x) => val(x, k)), files.filter((f) => f.cls.startsWith("human")).map((x) => val(x, k))) - 0.5);
  keys = [...keys].sort((a, b) => sep(b) - sep(a));
  console.log(`\n### ${title}\n`);
  console.log(`| signal | ${cols.map((c) => c.h).join(" | ")} |`);
  console.log(`| --- |${cols.map(() => " ---: ").join("|")}|`);
  for (const k of keys) console.log(`| ${k} | ${cols.map((c) => c.f(k)).join(" | ")} |`);
}

const metricKeys = [...new Set(files.flatMap((f) => Object.keys(f.metrics)))];
table("document metrics (continuous)", metricKeys, (f, k) => f.metrics[k] ?? NaN);
const ruleKeys = [...new Set(files.flatMap((f) => Object.keys(f.rules)))];
table(`rule totals (hits / ${UNIT.label})`, ruleKeys, (f, k) => ((f.rules[k] || 0) * UNIT.per) / f.chars);
const keys = [...new Set(files.flatMap((f) => Object.keys(f.counts)))];
table(`pattern hits (/ ${UNIT.label}; doc flags 0/1)`, keys, (f, k) => (DOC_FLAG.test(k) ? (f.counts[k] ? 1 : 0) : ((f.counts[k] || 0) * UNIT.per) / f.chars));

if (flags.includes("--files")) {
  console.log("\nper file");
  for (const f of files) console.log(`${f.cls.padEnd(13)} ${path.basename(f.file).padEnd(44)} ${String(f.chars).padStart(6)}c  ${Object.entries(f.metrics).map(([k, v]) => `${k}=${fmt(v)}`).join(" ")}`);
}
fs.writeFileSync(input.replace(/\.json$/, ".files.json"), JSON.stringify(files, null, 2));

// ---- bootstrap CI for the document metrics, resampling by cluster (author / generator) ----
// human-others files are named <author>-<slug>.md; mizchi is one cluster; AI files cluster by generator prefix.
const clusterOf = (f) => {
  const b = path.basename(f.file);
  if (f.group === "mizchi") return "mizchi";
  if (f.cls.startsWith("human-")) return b.split("-")[0];
  return `${f.cls}:${b.replace(/-?\d+\.md$/, "")}`;
};
// Seeded PRNG (mulberry32) so re-running measure does not churn the CI digits in results/.
let seed = 0x5eed;
const rand = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function bootAuc(posFiles, negFiles, k, iters = 1000) {
  const groups = (fs_) => Object.values(fs_.reduce((m, f) => ((m[clusterOf(f)] ||= []).push(f), m), {}));
  let P = groups(posFiles), N = groups(negFiles);
  let docLevel = false;
  if (P.length < 3) { P = posFiles.map((f) => [f]); docLevel = true; }
  if (N.length < 3) { N = negFiles.map((f) => [f]); docLevel = true; }
  if (!P.length || !N.length) return { lo: NaN, hi: NaN, docLevel };
  const draw = (G) => Array.from({ length: G.length }, () => G[Math.floor(rand() * G.length)]).flat();
  const v = (fs_) => fs_.map((f) => f.metrics[k] ?? NaN);
  const xs = [];
  for (let i = 0; i < iters; i++) {
    const a = auc(v(draw(P)), v(draw(N)));
    if (Number.isFinite(a)) xs.push(a);
  }
  if (xs.length < 100) return { lo: NaN, hi: NaN, docLevel };
  xs.sort((a, b) => a - b);
  return { lo: xs[Math.floor(xs.length * 0.025)], hi: xs[Math.floor(xs.length * 0.975)], docLevel };
}
// mizchi is a single cluster, so prefer multi-author human refs when available.
if (flags.includes("--ci")) {
  const ciRefs = REFS.filter((g) => g !== "mizchi");
  for (const refName of ciRefs.length ? ciRefs : REFS) {
    const ref = grp(refName);
    const label = refName === "mizchi" ? "mizchi" : `human-${refName}`;
    const cmp = aiCls.filter((c) => c !== "fixtures");
    console.log(`\n### document metrics vs ${label}: AUC [95% CI, cluster bootstrap; * = doc-level fallback (<3 clusters)]\n`);
    console.log(`| metric | ${cmp.map((c) => `${c} (${by(c).length})`).join(" | ")} |`);
    console.log(`| --- |${cmp.map(() => " ---: ").join("|")}|`);
    for (const k of metricKeys) {
      const cells = cmp.map((c) => {
        const a = auc(by(c).map((f) => f.metrics[k] ?? NaN), ref.map((f) => f.metrics[k] ?? NaN));
        const { lo, hi, docLevel } = bootAuc(by(c), ref, k);
        const valid = Number.isFinite(lo) && Number.isFinite(hi);
        const sig = valid && (hi < 0.5 || lo > 0.5) ? "**" : "";
        const mark = docLevel && valid ? "*" : "";
        return `${sig}${fmt(a)}${sig} [${fmt(lo)}, ${fmt(hi)}]${mark}`;
      });
      console.log(`| ${k} | ${cells.join(" | ")} |`);
    }
  }
}
