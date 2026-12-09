// Measure good vs bad prose samples and compute per-rule FP/TP + metric gaps.
// usage: node generator/profile.mjs --good <dir> --bad <dir> [--lang ja|en] [--max-fp 0.05] [--out profile.json]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

export function collectMarkdown(dir) {
  if (!dir || !fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .sort()
    .map((f) => path.resolve(dir, f));
}

export function lintFiles(files, lang = "ja", rootDir = process.cwd()) {
  if (!files.length) return [];
  const rc = path.resolve(rootDir, `.textlintrc.${lang}.json`);
  const rulesDir = path.resolve(rootDir, "rules", lang);
  const r = spawnSync(
    "pnpm",
    ["exec", "textlint", "-c", rc, "--rulesdir", rulesDir, "-f", "json", ...files],
    { cwd: rootDir, encoding: "utf8", env: { ...process.env, SLOP_METRICS: "1" }, maxBuffer: 64 * 1024 * 1024 }
  );
  if (!r.stdout) throw new Error(`textlint produced no output: ${r.stderr}`);
  return JSON.parse(r.stdout).map((doc) => {
    const metrics = {};
    const rules = new Set();
    const patterns = new Set();
    for (const m of doc.messages) {
      const mm = m.message.match(/^\[metric:([^\]]+)\]\s+(\S+)/);
      if (mm) { metrics[mm[1]] = Number(mm[2]); continue; }
      const sub = (m.message.match(/^\[([^\]]+)\]/) || [, "*"])[1];
      rules.add(m.ruleId);
      patterns.add(`${m.ruleId}:${sub}`);
    }
    return { file: path.basename(doc.filePath), metrics, rules: [...rules], patterns: [...patterns] };
  });
}

function quantiles(xs) {
  const s = xs.filter(Number.isFinite).sort((a, b) => a - b);
  if (!s.length) return null;
  const q = (p) => Number(s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(2));
  const mean = Number((s.reduce((a, b) => a + b, 0) / s.length).toFixed(2));
  return { n: s.length, p25: q(0.25), median: q(0.5), p75: q(0.75), mean };
}

function auc(pos, neg) {
  pos = pos.filter(Number.isFinite);
  neg = neg.filter(Number.isFinite);
  if (!pos.length || !neg.length) return null;
  let sum = 0;
  for (const p of pos) for (const n of neg) sum += p > n ? 1 : p === n ? 0.5 : 0;
  return Number((sum / (pos.length * neg.length)).toFixed(3));
}

export function buildProfile({ goodFiles, badFiles, lang = "ja", maxFp = 0.05, rootDir = process.cwd() }) {
  const good = lintFiles(goodFiles, lang, rootDir);
  const bad = lintFiles(badFiles, lang, rootDir);

  const metricNames = [...new Set([...good, ...bad].flatMap((d) => Object.keys(d.metrics)))].sort();
  const metrics = {};
  for (const k of metricNames) {
    const gv = good.map((d) => d.metrics[k]).filter(Number.isFinite);
    const bv = bad.map((d) => d.metrics[k]).filter(Number.isFinite);
    metrics[k] = {
      good: quantiles(gv),
      bad: quantiles(bv),
      auc_bad_gt_good: auc(bv, gv),
    };
  }

  const ruleNames = [...new Set([...good, ...bad].flatMap((d) => d.rules))].sort();
  const ruleStats = {};
  const recommendedRules = [];
  for (const r of ruleNames) {
    const fpCount = good.filter((d) => d.rules.includes(r)).length;
    const tpCount = bad.filter((d) => d.rules.includes(r)).length;
    const fpRate = good.length ? Number((fpCount / good.length).toFixed(3)) : 0;
    const tpRate = bad.length ? Number((tpCount / bad.length).toFixed(3)) : 0;
    ruleStats[r] = { fpCount, goodN: good.length, fpRate, tpCount, badN: bad.length, tpRate };
    if (fpRate <= maxFp && tpRate > fpRate) recommendedRules.push(r);
  }

  return {
    lang,
    generated_at: new Date().toISOString(),
    counts: { good: good.length, bad: bad.length },
    maxFp,
    recommendedRules,
    metrics,
    ruleStats,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const goodDir = arg("--good", "");
  const badDir = arg("--bad", "");
  const lang = arg("--lang", "ja");
  const maxFp = Number(arg("--max-fp", "0.05"));
  const out = arg("--out", "");
  if (!goodDir && !badDir) {
    console.error("Usage: node generator/profile.mjs --good <dir> --bad <dir> [--lang ja|en] [--max-fp 0.05] [--out profile.json]");
    process.exit(1);
  }
  const profile = buildProfile({
    goodFiles: collectMarkdown(goodDir),
    badFiles: collectMarkdown(badDir),
    lang,
    maxFp,
  });
  const json = JSON.stringify(profile, null, 2) + "\n";
  if (out) {
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    fs.writeFileSync(out, json);
    console.log(`Wrote profile to ${out} (good=${profile.counts.good}, bad=${profile.counts.bad}, recommended=${profile.recommendedRules.length})`);
  } else {
    process.stdout.write(json);
  }
}
