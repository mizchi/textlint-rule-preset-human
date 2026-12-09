// Heading shape (NW en.md false symmetry: Overview / Benefits / Drawbacks / Summary)
const TEMPLATE = /^(\d+[.)]\s*)?(Introduction|Intro|Overview|Background|Conclusion|Conclusions|Summary|Wrapping Up|Final Thoughts|Key Takeaways|Takeaways|Benefits|Drawbacks|Pros and Cons|Advantages|Disadvantages|Best Practices|Prerequisites|Getting Started|Common Pitfalls|Next Steps|What'?s Next\??|Why (It|This) Matters|Further Reading|References|Troubleshooting|TL;?DR)$/i;
const EMOJI = /\p{Extended_Pictographic}/u;
const SMALL = new Set(["a", "an", "the", "and", "or", "but", "for", "nor", "on", "in", "at", "to", "of", "by", "with", "vs", "via", "as", "from", "into"]);
export default (context) => {
  const { Syntax, RuleError, report, getSource } = context;
  return {
    [Syntax.Header](node) {
      const raw = getSource(node).replace(/^#+\s*/, "").trim();
      const t = raw.replace(/\p{Extended_Pictographic}|️/gu, "").replace(/`[^`]*`/g, "X").trim();
      if (TEMPLATE.test(t)) report(node, new RuleError(`[template] template heading "${t}"`));
      if (EMOJI.test(raw)) report(node, new RuleError(`[emoji] emoji in heading "${raw}"`));
      if (/^(Step \d+|Part \d+|\d+[.)])/i.test(t)) report(node, new RuleError(`[numbered] numbered heading "${t}"`));
      if (/:/.test(t) && node.depth >= 2) report(node, new RuleError(`[colon] "Label: subtitle" heading "${t}"`));
      const ws = t.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w));
      if (node.depth >= 2 && ws.length >= 3 && ws.slice(1).every((w) => SMALL.has(w.toLowerCase()) || /^[A-Z]/.test(w))) report(node, new RuleError(`[title-case] Title Case heading "${t}"`));
    },
  };
};
