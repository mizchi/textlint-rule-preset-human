// Shared helpers for the slop/* textlint rules.
import { StringSource } from "textlint-util-to-string";
import { split } from "sentence-splitter";

/** Paragraph text with inline code masked (length preserved) so JP regexes never match code. */
export function paragraphSource(node, Syntax) {
  const source = new StringSource(node, {
    replacer({ node: n, maskValue }) {
      if (n.type === Syntax.Code) return maskValue("_");
    },
  });
  return { source, text: source.toString() };
}

/** Map a [start, end) range in generated text back to a node-relative range. */
export function originalRange(source, start, end) {
  const s = source.originalIndexFromIndex(start) ?? 0;
  const e = source.originalIndexFromIndex(Math.max(start, end - 1));
  return [s, (e ?? s) + 1];
}

/** Japanese sentences of a plain string: [{text, start, end}] */
export function sentences(text) {
  return split(text)
    .filter((n) => n.type === "Sentence")
    .map((n) => ({ text: n.raw.trim(), start: n.range[0], end: n.range[1] }))
    .filter((s) => s.text.length > 0);
}

export function isInside(node, types) {
  let p = node.parent;
  while (p) {
    if (types.includes(p.type)) return true;
    p = p.parent;
  }
  return false;
}

/**
 * Build a dictionary rule. Each pattern: { id, re, message, fix? }
 * `fix` is (matchText) => replacement; it makes the rule fixable.
 * Messages are prefixed with [id] so the analysis can break hits down per pattern.
 */
export function dictionaryRule(patterns, { skipLists = false } = {}) {
  const fixable = patterns.some((p) => p.fix);
  const linter = (context) => {
    const { Syntax, RuleError, report, locator, fixer } = context;
    return {
      [Syntax.Paragraph](node) {
        if (isInside(node, [Syntax.BlockQuote, Syntax.Table])) return;
        if (skipLists && isInside(node, [Syntax.ListItem])) return;
        const { source, text } = paragraphSource(node, Syntax);
        for (const p of patterns) {
          const re = new RegExp(p.re.source, p.re.flags.includes("g") ? p.re.flags : p.re.flags + "g");
          for (const m of text.matchAll(re)) {
            const [s, e] = originalRange(source, m.index, m.index + m[0].length);
            const opts = { padding: locator.range([s, e]) };
            if (p.fix) opts.fix = fixer.replaceTextRange([s, e], p.fix(m[0], m));
            report(node, new RuleError(`[${p.id}] ${p.message}「${m[0]}」`, opts));
          }
        }
      },
    };
  };
  return fixable ? { linter, fixer: linter } : linter;
}

export const FIRST_PERSON = /(自分|僕|ぼく|私|わたし|筆者|俺|おれ|我々|自分たち)/;

/** Emit a continuous document metric when SLOP_METRICS=1 (analysis mode only). */
export function metric(context, root, name, value) {
  if (!process.env.SLOP_METRICS || root == null || !Number.isFinite(value)) return;
  const { report, RuleError, locator } = context;
  report(root, new RuleError(`[metric:${name}] ${value}`, { padding: locator.range([0, 1]) }));
}
