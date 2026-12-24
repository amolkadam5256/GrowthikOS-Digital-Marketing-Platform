// Collects every English text a visitor can see, for translation. Usage: node scripts/extract-text.mjs [folder...]
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ATTRS = new Set(["placeholder", "title", "alt", "aria-label", "label", "description", "text", "heading", "subtitle", "detail", "hint", "cta", "name", "eyebrow", "emptyText", "confirmLabel"]);
const SKIP_ATTRS = /^(className|class|href|src|id|key|type|variant|size|value|htmlFor|role|rel|target|method|d|viewBox|fill|stroke|align|side|style|autoComplete|inputMode|lang|dir|data-.*|aria-(?!label).*)$/;
const SKIP_KEYS = /^(id|slug|href|icon|color|className|path|route|key|type|status|code|url|src|image|variant|accent|gradient|tone|intlLocale|currency|flag|method|endpoint|email|phone|address|avatar|locale|date)$/;

/** Words a person reads; not code, addresses, class names or numbers. */
export const readable = (text) =>
  /^[A-Z][a-z]+(-[a-z]+)+$/.test(text) // Drag-and-drop
  || /[A-Za-z]{2}/.test(text) && text.length < 700
  && !/^\{0\}\/[^ ]*$/.test(text) // the rest of a link
  && !/^(https?:|\/|#|\.|@|\w+@)/.test(text)
  && !/^[a-z0-9]+([-_:./][a-z0-9[\]#%().]+)+$/i.test(text)
  && !/^[a-z][a-zA-Z0-9]*$/.test(text)
  && !/^[A-Z0-9_]+_[A-Z0-9_]+$/.test(text)
  && !/^(use (client|server)|[MmLl][\d. -]+)/.test(text)
  && !/(^|\s)(flex|grid|text-|bg-|px-|py-|mt-|mb-|rounded|border-|w-|h-\d|gap-|space-y)/.test(text);
export const clean = (text) => text.replace(/\s+/g, " ").trim();

const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", copy: "©", mdash: "—", ndash: "–", rarr: "→", larr: "←", hellip: "…", middot: "·", bull: "•", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’" };
const decode = (text) => text.replace(/&(#?\w+);/g, (all, name) => entities[name] ?? (name[0] === "#" ? String.fromCodePoint(name[1] === "x" ? parseInt(name.slice(2), 16) : +name.slice(1)) : all));

export function extract(folders) {
  const found = new Map();
  const add = (raw, file, shown = false) => {
    const text = clean(raw);
    if (!(shown ? /[A-Za-z]{2}/.test(text) : readable(text))) return;
    if (!found.has(text)) found.set(text, file);
  };
  const entries = folders.flatMap(function walk(p) {
    if (!fs.existsSync(p)) return [];
    if (fs.statSync(p).isFile()) return /\.tsx?$/.test(p) ? [p] : [];
    return fs.readdirSync(p).flatMap((name) => walk(path.join(p, name)));
  });
  const files = new Set(entries);
  for (const file of files) { // the set grows while the imports are followed
    for (const [, name] of fs.readFileSync(file, "utf8").matchAll(/(?:from\s*|import\(\s*)["']([@.][^"']*)["']/g)) {
      const base = name.startsWith("@/") ? name.slice(2) : path.join(path.dirname(file), name);
      const hit = [base + ".tsx", base + ".ts", base + "/index.tsx", base + "/index.ts"].find((p) => fs.existsSync(p));
      if (hit) files.add(hit);
    }
    const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const visit = (node) => {
      if (ts.isImportDeclaration(node) || ts.isTypeNode(node) || ts.isExportDeclaration(node) || ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) return;
      if (ts.isJsxText(node)) return add(decode(node.text), file, true);
      if (ts.isJsxAttribute(node)) {
        const name = node.name.getText();
        if (SKIP_ATTRS.test(name)) return;
        if (node.initializer && ts.isStringLiteral(node.initializer)) return ATTRS.has(name) || /^[A-Z][^{}<>]* /.test(node.initializer.text) ? add(decode(node.initializer.text), file) : undefined;
      }
      if (ts.isPropertyAssignment(node) && SKIP_KEYS.test(node.name.getText().replace(/["']/g, ""))) {
        if (ts.isStringLiteralLike(node.initializer)) return;
      }
      if (ts.isCallExpression(node) && /^(cn|clsx|cva|require|console\.\w+|fetch|apiFetch|localStorage\.\w+|.*addEventListener|.*includes|.*startsWith|.*split|.*replace|.*join|.*getItem)$/.test(node.expression.getText())) return;
      if (ts.isStringLiteralLike(node)) return add(node.text, file);
      if (ts.isTemplateExpression(node)) {
        return add(node.head.text + node.templateSpans.map((span, i) => `{${i}}` + span.literal.text).join(""), file);
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return found;
}

if (process.argv[1]?.endsWith("extract-text.mjs")) {
  const found = extract(process.argv.length > 2 ? process.argv.slice(2) : ["app"]);
  const words = [...found.keys()].join(" ").split(" ").length;
  console.log(JSON.stringify([...found.keys()], null, 1));
  console.error(`${found.size} texts, ${words} words`);
}
