/**
 * A deliberately tiny document model shared by the on-screen preview, the side-by-side diff,
 * the print handout and the .docx export. AI output is asked to use only a small Markdown
 * subset ("# " headings, "- " bullets, "1. " steps, blank-line paragraphs), and models often add
 * **bold** anyway, so that is understood too. Everything else stays literal text.
 *
 * Nothing here produces HTML for the page: renderers build React elements from these blocks,
 * so a `<script>` in model output is only ever shown as text.
 */

/** A run of inline text. Italics and code are reduced to plain text; only bold is kept. */
export interface InlineRun {
  text: string;
  bold: boolean;
}

/** One line of inline content: its plain text and the same text split into styled runs. */
export interface Inline {
  text: string;
  runs: InlineRun[];
}

export type Block =
  | ({ type: "heading"; level: 1 | 2 | 3 } & Inline)
  /** `text`/`runs` join the lines with spaces (print, .docx); `lines` keeps the hard breaks. */
  | ({ type: "paragraph"; lines: Inline[] } & Inline)
  | { type: "bullets"; items: Inline[] }
  | { type: "steps"; items: Inline[] };

const BULLET = /^\s*(?:[-*+•▪◦–]|\[[ xX]?\])\s+(.*)$/;
const STEP = /^\s*(\d{1,2})[.)]\s+(.*)$/;
const HEADING = /^\s*(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/;
const RULE = /^\s*([-*_])(?:\s*\1){2,}\s*$/;
const QUOTE = /^\s*>\s?/;
const EMPTY_HEADING = /^\s*#{1,6}\s*$/;

/**
 * Bold (`**x**`, `__x__`), italics (`*x*`, `_x_`), inline code and links. The look-arounds keep
 * `2 * 3`, `snake_case` and a lone `**` literal.
 */
const INLINE =
  /\*\*(?=\S)([\s\S]*?\S)\*\*|__(?=\S)([\s\S]*?\S)__|(?<![\p{L}\p{N}*\\])\*(?=\S)([^*\n]*?\S)\*(?![\p{L}\p{N}*])|(?<![\p{L}\p{N}_\\])_(?=\S)([^_\n]*?\S)_(?![\p{L}\p{N}_])|`([^`\n]+)`|\[([^\]\n]+)\]\(([^)\s]+)\)/gu;

const ESCAPED = /\\([\\`*_#[\]()>+\-.!])/g;

function unescape(text: string): string {
  return text.replace(ESCAPED, "$1");
}

function push(runs: InlineRun[], text: string, bold: boolean) {
  if (!text) return;
  const last = runs[runs.length - 1];
  if (last && last.bold === bold) last.text += text;
  else runs.push({ text, bold });
}

/** Parses inline Markdown into runs. Unknown syntax and unmatched markers stay literal. */
export function parseInline(text: string, bold = false): InlineRun[] {
  const runs: InlineRun[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const index = match.index;
    push(runs, unescape(text.slice(last, index)), bold);
    const [, strong1, strong2, em1, em2, code, linkText, linkUrl] = match;
    const strong = strong1 ?? strong2;
    const em = em1 ?? em2;
    if (strong !== undefined) {
      for (const run of parseInline(strong, true)) push(runs, run.text, run.bold);
    } else if (em !== undefined) {
      for (const run of parseInline(em, bold)) push(runs, run.text, run.bold);
    } else if (code !== undefined) {
      push(runs, code, bold);
    } else if (linkText !== undefined) {
      // Keep the address: a clinic web site can be part of the handout's content.
      const label = unescape(linkText);
      push(runs, label === linkUrl ? label : `${label} (${linkUrl ?? ""})`, bold);
    }
    last = index + match[0].length;
  }
  push(runs, unescape(text.slice(last)), bold);
  return runs;
}

export function parseInlineLine(text: string): Inline {
  const runs = parseInline(text);
  return { text: runs.map((r) => r.text).join(""), runs };
}

/** Strips inline Markdown emphasis (keeps the words). */
export function plainInline(text: string): string {
  return parseInlineLine(text).text;
}

function joinInline(lines: readonly Inline[]): Inline {
  const runs: InlineRun[] = [];
  lines.forEach((line, i) => {
    if (i > 0) push(runs, " ", runs[runs.length - 1]?.bold ?? false);
    for (const run of line.runs) push(runs, run.text, run.bold);
  });
  return { text: lines.map((l) => l.text).join(" "), runs };
}

export function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: Inline[] = [];

  const flush = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: "paragraph", lines: paragraph, ...joinInline(paragraph) });
      paragraph = [];
    }
  };
  const pushItem = (type: "bullets" | "steps", item: string) => {
    flush();
    const inline = parseInlineLine(item.trim());
    const last = blocks[blocks.length - 1];
    if (last && last.type === type) last.items.push(inline);
    else blocks.push({ type, items: [inline] });
  };

  for (const raw of text.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.replace(QUOTE, "").trimEnd();
    if (line.trim() === "" || RULE.test(line) || EMPTY_HEADING.test(line)) {
      flush();
      continue;
    }
    const heading = HEADING.exec(line);
    if (heading) {
      flush();
      const level = Math.min(3, heading[1]?.length ?? 1) as 1 | 2 | 3;
      const inline = parseInlineLine(heading[2] ?? "");
      if (inline.text.trim()) blocks.push({ type: "heading", level, ...inline });
      continue;
    }
    const bullet = BULLET.exec(line);
    if (bullet) {
      pushItem("bullets", bullet[1] ?? "");
      continue;
    }
    const step = STEP.exec(line);
    if (step) {
      pushItem("steps", step[2] ?? "");
      continue;
    }
    paragraph.push(parseInlineLine(line.trim()));
  }
  flush();
  return blocks;
}

/** Plain-text rendering for "Copy text" (bullets become "• ", no Markdown markers). */
export function blocksToPlainText(blocks: readonly Block[]): string {
  return blocks
    .map((block) => {
      switch (block.type) {
        case "heading":
          return block.level === 1 ? block.text.toUpperCase() : block.text;
        case "paragraph":
          return block.lines.map((l) => l.text).join("\n");
        case "bullets":
          return block.items.map((item) => `• ${item.text}`).join("\n");
        case "steps":
          return block.items.map((item, i) => `${i + 1}. ${item.text}`).join("\n");
      }
    })
    .join("\n\n");
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function runsToHtml(runs: readonly InlineRun[]): string {
  return runs
    .map((r) => (r.bold ? `<strong>${escapeHtml(r.text)}</strong>` : escapeHtml(r.text)))
    .join("");
}

/**
 * HTML for the clipboard's text/html flavour, so pasting into Word or an EHR keeps headings,
 * lists and bold. Every piece of text is escaped, and it is never inserted into this page.
 */
export function blocksToHtml(blocks: readonly Block[]): string {
  return blocks
    .map((block) => {
      switch (block.type) {
        case "heading":
          return `<h${block.level}>${runsToHtml(block.runs)}</h${block.level}>`;
        case "paragraph":
          return `<p>${block.lines.map((l) => runsToHtml(l.runs)).join("<br>")}</p>`;
        case "bullets":
        case "steps": {
          const tag = block.type === "bullets" ? "ul" : "ol";
          const items = block.items.map((i) => `<li>${runsToHtml(i.runs)}</li>`).join("");
          return `<${tag}>${items}</${tag}>`;
        }
      }
    })
    .join("\n");
}

export interface PlainRange {
  start: number;
  end: number;
}

/** One rendered line of a block, located in `PlainDocument.text`. */
export interface PlainLine extends PlainRange {
  bold: PlainRange[];
}

export interface PlainBlock {
  block: Block;
  /** Heading: one line. Paragraph: one per hard line. Lists: one per item. */
  lines: PlainLine[];
}

/**
 * The words of a Markdown document with every marker removed, plus where each block's lines
 * sit in that text. The diff, the fact check and the side-by-side view all work on `text`, so
 * "#", "**" and "1." never show up as changed words or as numbers, and highlight offsets line
 * up with what is drawn. Line structure is kept (blocks are separated by a blank line, list
 * items and paragraph lines by a newline) so sentence splitting matches the source.
 */
export interface PlainDocument {
  text: string;
  blocks: PlainBlock[];
}

export function toPlainDocument(markdown: string): PlainDocument {
  let text = "";
  const out: PlainBlock[] = [];
  const addLine = (inline: Inline, separator: string): PlainLine => {
    if (text) text += separator;
    const start = text.length;
    const bold: PlainRange[] = [];
    for (const run of inline.runs) {
      if (run.bold) bold.push({ start: text.length, end: text.length + run.text.length });
      text += run.text;
    }
    return { start, end: text.length, bold };
  };
  for (const block of parseBlocks(markdown)) {
    const lines: Inline[] =
      block.type === "heading" ? [block] : block.type === "paragraph" ? block.lines : block.items;
    out.push({ block, lines: lines.map((line, i) => addLine(line, i === 0 ? "\n\n" : "\n")) });
  }
  return { text, blocks: out };
}

/** Markdown to clean plain text (no "#", "-", "1." or "**"), for comparing and diffing. */
export function markdownToPlainText(markdown: string): string {
  return toPlainDocument(markdown).text;
}

const blank = (s: string) => s.replace(/[^\n]/g, " ");

/**
 * Replaces Markdown markers with spaces, keeping every other character at the same offset.
 * The editor's highlights point into the raw text, so scoring a Markdown document (after
 * "Edit the rewrite") must not shift offsets. Masking lets "1." step numbers and "**" drop out
 * of the readability counts while every jargon or sentence highlight still lands on its words.
 */
export function maskMarkdown(text: string): string {
  return text
    .split("\n")
    .map((line) => {
      if (RULE.test(line) || EMPTY_HEADING.test(line)) return blank(line);
      let masked = line.replace(/^\s*>\s?/, blank);
      if (/^\s*#{1,6}\s/.test(masked)) {
        masked = masked.replace(/^\s*#{1,6}\s+/, blank).replace(/\s+#+\s*$/, blank);
      } else {
        masked = masked
          .replace(/^\s*(?:[-*+•▪◦–]|\[[ xX]?\])\s+/, blank)
          .replace(/^\s*\d{1,2}[.)]\s+/, blank);
      }
      return masked
        .replace(/\*\*(?=\S)(.*?\S)\*\*/g, (_m, inner: string) => `  ${inner}  `)
        .replace(/__(?=\S)(.*?\S)__/g, (_m, inner: string) => `  ${inner}  `)
        .replace(/`([^`]+)`/g, (_m, inner: string) => ` ${inner} `);
    })
    .join("\n");
}
