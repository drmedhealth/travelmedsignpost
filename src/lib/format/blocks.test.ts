import { describe, expect, it } from "vitest";

import {
  blocksToHtml,
  blocksToPlainText,
  markdownToPlainText,
  maskMarkdown,
  parseBlocks,
  parseInline,
  toPlainDocument,
  type Block,
} from "./blocks";
import { handoutClipboard } from "./clipboard";

/** Block shapes reduced to their plain text, so expectations stay readable. */
function simple(blocks: Block[]) {
  return blocks.map((b) =>
    b.type === "bullets" || b.type === "steps"
      ? { type: b.type, items: b.items.map((i) => i.text) }
      : b.type === "heading"
        ? { type: b.type, level: b.level, text: b.text }
        : { type: b.type, text: b.text },
  );
}

const SCREENSHOT = `# Going Home After Pneumonia

## What this is about
You were in the hospital for a **lung infection** (pneumonia).

## Medicines
- Take **amoxicillin-clavulanate 875 mg** twice a day for 5 days.
- Do not take more than 3000 mg of acetaminophen in 24 hours.

## Check your understanding
1. How many days will you take the antibiotic?
2. When should you call 911?`;

describe("parseBlocks", () => {
  it("parses headings, paragraphs, bullets and numbered steps", () => {
    const blocks = parseBlocks(
      "# Going home\n\nYou had surgery on your knee.\nRest today.\n\n## What to do\n- Keep it dry\n* Raise your leg\n\n1. Take the pill\n2) Drink water",
    );
    expect(simple(blocks)).toEqual([
      { type: "heading", level: 1, text: "Going home" },
      { type: "paragraph", text: "You had surgery on your knee. Rest today." },
      { type: "heading", level: 2, text: "What to do" },
      { type: "bullets", items: ["Keep it dry", "Raise your leg"] },
      { type: "steps", items: ["Take the pill", "Drink water"] },
    ]);
  });

  it("keeps a paragraph's hard line breaks for the side-by-side view", () => {
    const [block] = parseBlocks("Patient: [NAME]\nMRN: [MRN]");
    expect(block?.type === "paragraph" && block.lines.map((l) => l.text)).toEqual([
      "Patient: [NAME]",
      "MRN: [MRN]",
    ]);
  });

  it("keeps bold and drops the other emphasis markers", () => {
    const [block] = parseBlocks("**Call 911** if you have *chest pain* or `fever`.");
    expect(block?.type === "paragraph" && block.runs).toEqual([
      { text: "Call 911", bold: true },
      { text: " if you have chest pain or fever.", bold: false },
    ]);
  });

  it("parses a bold title inside a heading and bold inside list items", () => {
    const blocks = parseBlocks("## **When to call**\n- Call if **fever** over 101°F");
    expect(blocks[0]).toMatchObject({ type: "heading", level: 2, text: "When to call" });
    expect(blocks[1]?.type === "bullets" && blocks[1].items[0]?.runs).toEqual([
      { text: "Call if ", bold: false },
      { text: "fever", bold: true },
      { text: " over 101°F", bold: false },
    ]);
  });

  it("copes with nested lists, deep headings, rules, quotes and odd input", () => {
    const blocks = parseBlocks(
      "#### Small heading ##\n- Outer\n    - Inner\n  + Plus\n---\n> Quoted line\n\n**unclosed bold\n#NoSpace\n2 * 3 = 6 and snake_case_name",
    );
    expect(simple(blocks)).toEqual([
      { type: "heading", level: 3, text: "Small heading" },
      { type: "bullets", items: ["Outer", "Inner", "Plus"] },
      {
        type: "paragraph",
        text: "Quoted line",
      },
      { type: "paragraph", text: "**unclosed bold #NoSpace 2 * 3 = 6 and snake_case_name" },
    ]);
    expect(parseBlocks("")).toEqual([]);
    expect(parseBlocks("#\n##   \n\n")).toEqual([]);
  });

  it("keeps links' addresses and escaped markers as text", () => {
    expect(parseInline("See [our site](https://example.org) \\*not bold\\*")).toEqual([
      { text: "See our site (https://example.org) *not bold*", bold: false },
    ]);
  });

  it("treats HTML as literal text", () => {
    const blocks = parseBlocks('<script>alert("x")</script>\n- <b>hi</b>');
    expect(simple(blocks)).toEqual([
      { type: "paragraph", text: '<script>alert("x")</script>' },
      { type: "bullets", items: ["<b>hi</b>"] },
    ]);
  });
});

describe("plain text", () => {
  it("renders plain text for copying (no # or **)", () => {
    const text = blocksToPlainText(parseBlocks("# Title\n- **a**\n- b\n1. c"));
    expect(text).toBe("TITLE\n\n• a\n• b\n\n1. c");
  });

  it("strips every marker from a model rewrite", () => {
    const plain = markdownToPlainText(SCREENSHOT);
    expect(plain).not.toMatch(/[#*]/);
    expect(plain).not.toMatch(/^\s*(?:-|\d\.)\s/m);
    expect(plain).toBe(
      [
        "Going Home After Pneumonia",
        "What this is about",
        "You were in the hospital for a lung infection (pneumonia).",
        "Medicines",
        "Take amoxicillin-clavulanate 875 mg twice a day for 5 days.\nDo not take more than 3000 mg of acetaminophen in 24 hours.",
        "Check your understanding",
        "How many days will you take the antibiotic?\nWhen should you call 911?",
      ].join("\n\n"),
    );
  });

  it("locates each line and bold run in the plain text", () => {
    const doc = toPlainDocument(SCREENSHOT);
    for (const { lines } of doc.blocks) {
      for (const line of lines) {
        for (const b of line.bold) {
          expect(b.start).toBeGreaterThanOrEqual(line.start);
          expect(b.end).toBeLessThanOrEqual(line.end);
        }
      }
    }
    const bold = doc.blocks.flatMap((b) => b.lines.flatMap((l) => l.bold));
    expect(bold.map((r) => doc.text.slice(r.start, r.end))).toEqual([
      "lung infection",
      "amoxicillin-clavulanate 875 mg",
    ]);
  });

  it("is a prefix-stable transform, so a truncated rewrite keeps the same offsets", () => {
    const cut = SCREENSHOT.slice(0, SCREENSHOT.indexOf("## Check"));
    expect(markdownToPlainText(SCREENSHOT).startsWith(markdownToPlainText(cut))).toBe(true);
  });

  it("masks markers without moving any other character", () => {
    const md = "## What to do ##\n1. Take **500 mg** now\n- Rest `today`";
    const masked = maskMarkdown(md);
    expect(masked).toHaveLength(md.length);
    expect(masked).not.toMatch(/[#*`]|\b1\./);
    for (const word of ["What", "Take", "500", "now", "Rest", "today"]) {
      expect(masked.indexOf(word)).toBe(md.indexOf(word));
    }
  });
});

describe("clipboard payload", () => {
  it("writes clean plain text and escaped, structured HTML", () => {
    const { plain, html } = handoutClipboard(
      "# Title\n\nCall **911** <script>x</script>\n- a & b\n1. step",
    );
    expect(plain).toBe("TITLE\n\nCall 911 <script>x</script>\n\n• a & b\n\n1. step");
    expect(html).toBe(
      "<h1>Title</h1>\n<p>Call <strong>911</strong> &lt;script&gt;x&lt;/script&gt;</p>\n<ul><li>a &amp; b</li></ul>\n<ol><li>step</li></ol>",
    );
    expect(blocksToHtml(parseBlocks('"quote"'))).toBe("<p>&quot;quote&quot;</p>");
  });
});
