"""Make Word files from the Markdown documents: python3 docs/build_word.py

Needs only Python. Edit the .md files, never the .docx files: they are written again each time.
"""
import re
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

DOCS = Path(__file__).resolve().parent
OUT = DOCS / "word"
WIDTH = 9638  # A4 with 2 cm margins, in twentieths of a point
RED, INK, GRAY, MIST = "D90B1C", "111827", "5F6673", "F2F2F2"
NS = ('xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"')
INLINE = re.compile(r"\*\*(?P<b>.+?)\*\*|\*(?P<i>[^*\s][^*]*)\*|`(?P<c>[^`]+)`|\[(?P<t>[^\]]+)\]\((?P<u>[^)\s]+)\)")


def order() -> list[Path]:
    numbered = [p for p in sorted(DOCS.glob("0*.md"))]
    tools = sorted((DOCS / "tools").glob("*.md"), key=lambda p: (p.name != "README.md", p.name))
    return [DOCS / "README.md", *numbered, *sorted((DOCS / "modules").glob("*.md")), *tools, DOCS / "ROADMAP.md"]


def anchor(path: Path) -> str:
    return "doc_" + re.sub(r"\W", "_", str(path.relative_to(DOCS).with_suffix("")))[:34]


def word_name(path: Path) -> Path:
    rel = path.relative_to(DOCS)
    return rel.with_name("00-START-HERE.docx") if str(rel) == "README.md" else rel.with_suffix(".docx")


def run(text: str, bold=False, code=False, color="", link=False) -> str:
    p = ('<w:rFonts w:ascii="Menlo" w:hAnsi="Menlo"/>' if code else "") + ("<w:b/><w:bCs/>" if bold else "")
    color = RED if link else color
    p += f'<w:color w:val="{color}"/>' if color else ""
    p += '<w:sz w:val="18"/>' if code else ""
    p += '<w:u w:val="single"/>' if link else ""
    return f'<w:r>{f"<w:rPr>{p}</w:rPr>" if p else ""}<w:t xml:space="preserve">{escape(text)}</w:t></w:r>'


class Document:
    def __init__(self, combined: bool):
        self.combined, self.body, self.links, self.lists, self.marks = combined, [], [], 0, 0
        self.known = set(order())

    def inline(self, text: str, src: Path, bold=False, color="") -> str:
        out, at = [], 0
        for m in INLINE.finditer(text):
            out.append(run(text[at:m.start()], bold, color=color)) if m.start() > at else None
            at = m.end()
            if m["b"]:
                out.append(self.inline(m["b"], src, True, color))
            elif m["i"]:
                out.append(self.inline(m["i"], src, bold, GRAY))
            elif m["c"]:
                out.append(run(m["c"], bold, code=True, color=color))
            else:
                out.append(self.link(re.sub(r"\.md$", "", m["t"].replace("`", "")), m["u"], src))
        out.append(run(text[at:], bold, color=color)) if at < len(text) else None
        return "".join(out)

    def link(self, label: str, url: str, src: Path) -> str:
        inside = run(label, link=True)
        if not url.startswith("http"):
            target = (src.parent / url.split("#")[0]).resolve()
            if target not in self.known:
                return run(label, bold=True)
            if self.combined:
                return f'<w:hyperlink w:anchor="{anchor(target)}">{inside}</w:hyperlink>'
            here = word_name(src).parent
            url = ("../" * len(here.parts)) + word_name(target).as_posix()
        self.links.append(url)
        return f'<w:hyperlink r:id="rLink{len(self.links)}">{inside}</w:hyperlink>'

    def para(self, content: str, style="", props="") -> None:
        style = f'<w:pStyle w:val="{style}"/>' if style else ""
        self.body.append(f"<w:p><w:pPr>{style}{props}</w:pPr>{content}</w:p>")

    def heading(self, text: str, level: int, src: Path, first: bool) -> None:
        content = self.inline(text, src)
        if first:
            self.marks += 1
            content = f'<w:bookmarkStart w:id="{self.marks}" w:name="{anchor(src)}"/>{content}<w:bookmarkEnd w:id="{self.marks}"/>'
        self.para(content, f"Heading{level}", "<w:pageBreakBefore/>" if first and self.combined else "")

    def table(self, rows: list[list[str]], src: Path) -> None:
        n = len(rows[0])
        plain = [[re.sub(r"\]\([^)]*\)|[*`\[]", "", c) for c in r] for r in rows]
        word = [max(max((len(w) for w in r[i].split()), default=1) for r in plain) for i in range(n)]
        size = [max(6, min(word[i], 18), min(46, sum(len(r[i]) for r in plain) / len(plain) * 1.2)) for i in range(n)]
        cols = [int(WIDTH * s / sum(size)) for s in size]
        cols[-1] += WIDTH - sum(cols)
        x = (f'<w:tbl><w:tblPr><w:tblStyle w:val="Grid"/><w:tblW w:w="{WIDTH}" w:type="dxa"/><w:tblLayout w:type="fixed"/>'
             f'</w:tblPr><w:tblGrid>{"".join(f"<w:gridCol w:w=\"{c}\"/>" for c in cols)}</w:tblGrid>')
        for i, r in enumerate(rows):
            x += f'<w:tr><w:trPr><w:cantSplit/>{"<w:tblHeader/>" if i == 0 else ""}</w:trPr>'
            for c, w in zip(r, cols):
                shade = f'<w:shd w:val="clear" w:color="auto" w:fill="{INK}"/>' if i == 0 else ""
                text = self.inline(c, src, bold=i == 0, color="FFFFFF" if i == 0 else "")
                x += f'<w:tc><w:tcPr><w:tcW w:w="{w}" w:type="dxa"/>{shade}</w:tcPr><w:p><w:pPr><w:pStyle w:val="Cell"/></w:pPr>{text}</w:p></w:tc>'
            x += "</w:tr>"
        self.body.append(x + "</w:tbl>")
        self.para("", "Cell")

    def diagram(self, lines: list[str], src: Path) -> None:
        """Word cannot draw Mermaid, so the arrows become a table of steps."""
        names: dict[str, str] = {}
        rows = []
        node = r"(\w+)(?:\[\((.+?)\)\]|\[(.+?)\]|\{(.+?)\})?"
        for line in lines[1:]:
            parts = re.split(r"\s*-->\s*(?:\|(.+?)\|)?\s*", line.strip())
            ids = []
            for p in parts[::2]:
                m = re.fullmatch(node, p.strip())
                if m:
                    label = m[2] or m[3] or m[4]
                    names[m[1]] = label or names.get(m[1], m[1])
                    ids.append(m[1])
            rows += [(a, parts[1::2][i] or "", b) for i, (a, b) in enumerate(zip(ids, ids[1:]))]
        merged: dict[str, list[str]] = {}
        for a, note, b in rows:
            merged.setdefault(a, []).append(names[b] + (f" ({note})" if note else ""))
        self.table([["पायरी", "त्यानंतर"], *[[names[a], " / ".join(b)] for a, b in merged.items()]], src)

    def add(self, src: Path) -> None:
        lines, i, first = src.read_text(encoding="utf-8").splitlines(), 0, True
        while i < len(lines):
            line = lines[i]
            if line.startswith("```"):
                kind, block = line[3:].strip(), []
                i += 1
                while not lines[i].startswith("```"):
                    block.append(lines[i])
                    i += 1
                if kind == "mermaid":
                    self.diagram(block, src)
                else:
                    for b in block:
                        self.para(run(b or " ", code=True), "Code")
                    self.para("", "Cell")
            elif m := re.match(r"(#{1,4}) (.+)", line):
                self.heading(m[2], min(len(m[1]), 3), src, first)
                first = False
            elif line.startswith("|"):
                rows = []
                while i < len(lines) and lines[i].startswith("|"):
                    cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                    if not re.fullmatch(r"[|\-: ]+", lines[i]):
                        rows.append(cells)
                    i += 1
                self.table(rows, src)
                continue
            elif m := re.match(r"\s*- \[( |x)\] (.+)", line):
                self.para(run("☐ " if m[1] == " " else "☑ ") + self.inline(m[2], src), "Check")
            elif m := re.match(r"\s*- (.+)", line):
                self.para(self.inline(m[1], src), "Bullet", '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>')
            elif m := re.match(r"\s*(\d+)\. (.+)", line):
                if m[1] == "1" or not self.lists:
                    self.lists += 1
                num = f'<w:numPr><w:ilvl w:val="0"/><w:numId w:val="{self.lists + 1}"/></w:numPr>'
                self.para(self.inline(m[2], src), "Bullet", num)
            elif line.strip() and not line.startswith("<!--"):
                self.para(self.inline(line.strip(), src))
            i += 1

    def save(self, path: Path, title: str) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        section = ('<w:sectPr><w:footerReference w:type="default" r:id="rFooter"/><w:pgSz w:w="11906" w:h="16838"/>'
                   '<w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr>')
        rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
        links = "".join(f'<Relationship Id="rLink{i}" Type="{rel}/hyperlink" Target="{escape(u, {chr(34): "&quot;"})}" TargetMode="External"/>'
                        for i, u in enumerate(self.links, 1))
        level = '<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="{}"/><w:lvlText w:val="{}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="454" w:hanging="340"/></w:pPr></w:lvl>'
        nums = "".join(f'<w:num w:numId="{n + 1}"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>'
                       for n in range(1, self.lists + 1))
        head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        types = "application/vnd.openxmlformats-officedocument.wordprocessingml"
        files = {
            "[Content_Types].xml": f'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="{types}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="{types}.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="{types}.numbering+xml"/><Override PartName="/word/footer1.xml" ContentType="{types}.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>',
            "_rels/.rels": f'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="{rel}/officeDocument" Target="word/document.xml"/><Relationship Id="r2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>',
            "docProps/core.xml": f'<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>{escape(title)}</dc:title><dc:creator>Growthik Media</dc:creator></cp:coreProperties>',
            "word/_rels/document.xml.rels": f'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rStyles" Type="{rel}/styles" Target="styles.xml"/><Relationship Id="rNum" Type="{rel}/numbering" Target="numbering.xml"/><Relationship Id="rFooter" Type="{rel}/footer" Target="footer1.xml"/>{links}</Relationships>',
            "word/document.xml": f'<w:document {NS}><w:body>{"".join(self.body)}{section}</w:body></w:document>',
            "word/styles.xml": styles(),
            "word/numbering.xml": f'<w:numbering {NS}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/>{level.format("bullet", "•")}</w:abstractNum><w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="singleLevel"/>{level.format("decimal", "%1.")}</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>{nums}</w:numbering>',
            "word/footer1.xml": f'<w:ftr {NS}><w:p><w:pPr><w:pStyle w:val="Footer"/></w:pPr>{run("GrowthikOS  ·  ")}<w:fldSimple w:instr=" PAGE ">{run("1")}</w:fldSimple></w:p></w:ftr>',
        }
        with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
            for name, xml in files.items():
                z.writestr(name, head + xml)


def styles() -> str:
    def style(sid, name, size, before=0, after=0, color=INK, bold=False, extra="", based="Normal"):
        b = "<w:b/><w:bCs/>" if bold else ""
        base = "" if sid == "Normal" else f'<w:basedOn w:val="{based}"/>'
        default = ' w:default="1"' if sid == "Normal" else ""
        return (f'<w:style w:type="paragraph"{default} w:styleId="{sid}"><w:name w:val="{name}"/>{base}<w:qFormat/><w:pPr>{extra.split("@")[0]}'
                f'<w:spacing w:before="{before}" w:after="{after}" w:line="276" w:lineRule="auto"/>{extra.split("@")[1] if "@" in extra else ""}</w:pPr>'
                f'<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Kohinoor Devanagari"/>{b}<w:color w:val="{color}"/><w:sz w:val="{size}"/><w:szCs w:val="{size}"/></w:rPr></w:style>')
    line = "".join(f'<w:{s} w:val="single" w:sz="4" w:space="0" w:color="D5D8DD"/>' for s in ("top", "left", "bottom", "right", "insideH", "insideV"))
    return (f'<w:styles {NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Kohinoor Devanagari"/>'
            '<w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-IN" w:bidi="mr-IN"/></w:rPr></w:rPrDefault></w:docDefaults>'
            + style("Normal", "Normal", 22, 0, 120)
            + style("Heading1", "heading 1", 40, 0, 200, INK, True, '<w:keepNext/>@<w:outlineLvl w:val="0"/>')
            + style("Heading2", "heading 2", 28, 320, 120, RED, True, '<w:keepNext/>@<w:outlineLvl w:val="1"/>')
            + style("Heading3", "heading 3", 24, 240, 80, INK, True, '<w:keepNext/>@<w:outlineLvl w:val="2"/>')
            + style("Bullet", "Bullet", 22, 0, 60)
            + style("Check", "Check", 22, 0, 60, extra='@<w:ind w:left="454" w:hanging="340"/>')
            + style("Cell", "Cell", 19, 40, 40)
            + style("Code", "Code", 18, 0, 0, extra=f'<w:shd w:val="clear" w:color="auto" w:fill="{MIST}"/>')
            + style("Footer", "footer", 16, 0, 0, GRAY)
            + f'<w:style w:type="table" w:styleId="Grid"><w:name w:val="Grid"/><w:tblPr><w:tblBorders>{line}</w:tblBorders>'
              '<w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>')


def title_of(path: Path) -> str:
    return next(l[2:] for l in path.read_text(encoding="utf-8").splitlines() if l.startswith("# "))


def main() -> None:
    everything = Document(combined=True)
    everything.para(run("GrowthikOS: संपूर्ण documentation"), "Heading1")
    everything.para(run("एखाद्या नावावर click केल्यास ते document उघडेल."))
    for src in order():
        single = Document(combined=False)
        single.add(src)
        single.save(OUT / word_name(src), title_of(src))
        group = src.parent.name if src.parent != DOCS else ""
        everything.para(f'<w:hyperlink w:anchor="{anchor(src)}">{run(title_of(src).replace("`", ""), link=True)}</w:hyperlink>'
                        + (run(f"  ({group})", color=GRAY) if group else ""), "Cell")
    for src in order():
        everything.add(src)
    everything.save(OUT / "GrowthikOS-Complete.docx", "GrowthikOS documentation")
    print(len(order()) + 1, "Word files in", OUT)


if __name__ == "__main__":
    main()
