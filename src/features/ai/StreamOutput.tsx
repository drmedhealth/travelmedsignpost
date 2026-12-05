"use client";

import { HandoutBlocks } from "@/components/ui/HandoutBlocks";
import type { RunStatus } from "./useAiRunner";

/**
 * Live view of a streaming response: shimmer while connecting, then the text formatted as it
 * arrives (partial Markdown parses fine line by line), with a caret.
 */
export function StreamOutput({
  status,
  text,
  dir,
}: {
  status: RunStatus;
  text: string;
  dir?: "ltr" | "rtl";
}) {
  if (status === "connecting") {
    return (
      <div
        className="space-y-3 rounded-2xl border border-line/25 bg-surface p-5"
        aria-hidden="true"
      >
        <div className="skeleton h-5 w-2/5" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-11/12" />
        <div className="skeleton h-4 w-4/5" />
        <div className="skeleton mt-4 h-5 w-1/3" />
        <div className="skeleton h-4 w-10/12" />
      </div>
    );
  }
  return (
    <div
      dir={dir}
      className="max-h-[560px] overflow-auto rounded-2xl border border-primary/25 bg-surface p-5"
      aria-hidden="true"
    >
      <HandoutBlocks text={text} />
      <span className="ml-0.5 inline-block h-[1.1em] w-[3px] translate-y-[3px] animate-blink rounded-sm bg-pop" />
    </div>
  );
}
