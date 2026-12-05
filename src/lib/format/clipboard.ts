import { blocksToHtml, blocksToPlainText, parseBlocks } from "./blocks";

export interface ClipboardPayload {
  plain: string;
  html: string;
}

/** Clean plain text (no "#" or "**") and escaped HTML for the same handout. */
export function handoutClipboard(markdown: string): ClipboardPayload {
  const blocks = parseBlocks(markdown);
  return { plain: blocksToPlainText(blocks), html: blocksToHtml(blocks) };
}

/**
 * Copies a handout as rich text (headings, lists and bold survive a paste into Word or an
 * EHR) with a plain-text flavour alongside. Falls back to plain text where ClipboardItem is
 * missing or refuses text/html. Returns which flavour was written.
 */
export async function copyHandout(markdown: string): Promise<"rich" | "plain"> {
  const { plain, html } = handoutClipboard(markdown);
  if (typeof ClipboardItem !== "undefined" && typeof navigator.clipboard.write === "function") {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/plain": new Blob([plain], { type: "text/plain" }),
          "text/html": new Blob([html], { type: "text/html" }),
        }),
      ]);
      return "rich";
    } catch {
      // Some browsers reject text/html; the plain copy below still works.
    }
  }
  await navigator.clipboard.writeText(plain);
  return "plain";
}
