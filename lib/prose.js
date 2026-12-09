// Count prose characters: no frontmatter, code blocks, headings, tables, inline code, URLs, whitespace.
export function proseChars(raw) {
  let t = raw.replace(/^---\n[\s\S]*?\n---\n/, "");
  t = t.replace(/^(```|~~~)[\s\S]*?^\1.*$/gm, "");
  t = t.split("\n").filter((l) => !/^\s*(#|\|)/.test(l)).join("\n");
  t = t.replace(/`[^`]*`/g, "").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/https?:\/\/\S+/g, "");
  return t.replace(/\s/g, "").length;
}

// Count prose words (English): same exclusions as proseChars.
export function proseWords(raw) {
  let t = raw.replace(/^---\n[\s\S]*?\n---\n/, "");
  t = t.replace(/^(```|~~~)[\s\S]*?^\1.*$/gm, "");
  t = t.split("\n").filter((l) => !/^\s*(#|\|)/.test(l)).join("\n");
  t = t.replace(/`[^`]*`/g, "").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/https?:\/\/\S+/g, "");
  return (t.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
}
