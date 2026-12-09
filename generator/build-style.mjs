// Generate a reusable style prompt (PROMPT.md) and textlint preset from a style definition directory.
// usage: node generator/build-style.mjs generator/styles/<name> [--write-preset]
import fs from "node:fs";
import path from "node:path";

export function renderPrompt(style, profile = null) {
  const lines = [
    `# Style Prompt: ${style.title}`,
    "",
    `> Generated from \`style.json\` (id: \`${style.id}\`, lang: \`${style.lang}\`). Regenerate whenever you update reference samples or switch target models.`,
    "",
    style.summary,
    "",
  ];

  if (style.constraints?.length) {
    lines.push("## 絶対制約", "");
    for (const c of style.constraints) lines.push(`- ${c}`);
    lines.push("");
  }

  if (style.registers?.length) {
    lines.push("## レジスターの使い分け", "");
    for (const r of style.registers) {
      lines.push(`### ${r.name}`);
      lines.push(`- 適用場面: ${r.when}`);
      lines.push(`- 特徴: ${r.guidance}`);
      if (r.examples?.length) {
        lines.push(`- 例: ${r.examples.map((e) => `\`${e}\``).join(" / ")}`);
      }
      lines.push("");
    }
  }

  if (style.structure?.length) {
    lines.push("## 構成・リズムの原則", "");
    style.structure.forEach((s, i) => lines.push(`${i + 1}. ${s}`));
    lines.push("");
  }

  if (style.avoid?.length) {
    lines.push("## 避けること（アンチパターン）", "");
    for (const a of style.avoid) lines.push(`- ${a}`);
    lines.push("");
  }

  const targetMetrics = profile?.metrics
    ? Object.entries(profile.metrics)
        .filter(([, v]) => v.good)
        .map(([k, v]) => `| \`${k}\` | ${v.good.median} [${v.good.p25}, ${v.good.p75}] |`)
    : style.baselineMetrics
      ? Object.entries(style.baselineMetrics).map(([k, v]) => `| \`${k}\` | ${v} |`)
      : [];

  if (targetMetrics.length) {
    lines.push("## 参考ベースライン（目安・数値合わせの目標にはしないこと）", "");
    lines.push("| metric | reference range |", "| --- | ---: |", ...targetMetrics, "");
  }

  lines.push("## 実行プロンプト（コピー用）", "", "```markdown", style.promptTemplate.trim(), "```", "");
  return lines.join("\n");
}

export function renderPresetModule(style) {
  const lang = style.lang || "ja";
  const rules = style.preset?.rules || [];
  const options = style.preset?.options || {};
  const imports = [];
  const ruleEntries = [];
  const configEntries = [];

  for (const r of rules) {
    const ident = r.replace(/[^a-zA-Z0-9]+([a-zA-Z0-9])/g, (_, c) => c.toUpperCase()).replace(/^[^a-zA-Z]/, "r");
    const opt = options[r];
    if (r === "slop-flat-log" && opt && typeof opt === "object") {
      imports.push(`import { createFlatLogRule } from "../rules/${lang}/${r}.js";`);
      ruleEntries.push(`  ${JSON.stringify(r)}: createFlatLogRule(${JSON.stringify(opt)}),`);
      configEntries.push(`  ${JSON.stringify(r)}: ${JSON.stringify(opt)},`);
    } else {
      imports.push(`import ${ident} from "../rules/${lang}/${r}.js";`);
      ruleEntries.push(`  ${JSON.stringify(r)}: ${ident},`);
      configEntries.push(`  ${JSON.stringify(r)}: ${JSON.stringify(opt ?? true)},`);
    }
  }

  return [
    `// Auto-generated preset for style "${style.id}" (${style.title}).`,
    `// Source: generator/styles/${style.id}/style.json`,
    ...imports,
    "",
    "export const rules = {",
    ...ruleEntries,
    "};",
    "",
    "export const rulesConfig = {",
    ...configEntries,
    "};",
    "",
    "export default { rules, rulesConfig };",
    "",
  ].join("\n");
}

export function buildStyle(styleDir, { writePreset = false, rootDir = process.cwd() } = {}) {
  const absDir = path.resolve(styleDir);
  const style = JSON.parse(fs.readFileSync(path.join(absDir, "style.json"), "utf8"));
  const profilePath = path.join(absDir, "profile.json");
  const profile = fs.existsSync(profilePath) ? JSON.parse(fs.readFileSync(profilePath, "utf8")) : null;

  const promptMd = renderPrompt(style, profile);
  const promptOut = path.join(absDir, "PROMPT.md");
  fs.writeFileSync(promptOut, promptMd);

  let presetOut = null;
  if (writePreset && style.preset?.output) {
    presetOut = path.resolve(rootDir, style.preset.output);
    fs.writeFileSync(presetOut, renderPresetModule(style));
  }
  return { style, promptOut, presetOut };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const styleDir = process.argv[2];
  const writePreset = process.argv.includes("--write-preset");
  if (!styleDir) {
    console.error("Usage: node generator/build-style.mjs generator/styles/<name> [--write-preset]");
    process.exit(1);
  }
  const { promptOut, presetOut } = buildStyle(styleDir, { writePreset });
  console.log(`Generated ${path.relative(process.cwd(), promptOut)}${presetOut ? ` and ${path.relative(process.cwd(), presetOut)}` : ""}`);
}
