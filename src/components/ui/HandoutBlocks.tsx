import { Fragment } from "react";

import { parseBlocks, type Block, type InlineRun } from "@/lib/format/blocks";
import { cn } from "@/lib/utils/cn";

/** Inline runs as React text nodes (never HTML), bold runs in <strong>. */
export function Runs({ runs }: { runs: readonly InlineRun[] }) {
  return (
    <>
      {runs.map((run, i) =>
        run.bold ? (
          <strong key={i} className="font-bold">
            {run.text}
          </strong>
        ) : (
          <Fragment key={i}>{run.text}</Fragment>
        ),
      )}
    </>
  );
}

/** Renders the shared block model (headings, paragraphs, bullets, steps) as styled HTML. */
export function HandoutBlocks({
  text,
  blocks,
  large = false,
  className,
}: {
  text?: string;
  blocks?: readonly Block[];
  large?: boolean;
  className?: string;
}) {
  const list = blocks ?? parseBlocks(text ?? "");
  return (
    <div
      className={cn(
        large ? "text-[20px] leading-[1.7]" : "text-[15.5px] leading-[1.7]",
        "space-y-3 [overflow-wrap:anywhere]",
        className,
      )}
    >
      {list.map((block, index) => {
        switch (block.type) {
          case "heading":
            return block.level === 1 ? (
              <h2 key={index} className={cn(large ? "text-3xl" : "text-2xl", "text-ink")}>
                <Runs runs={block.runs} />
              </h2>
            ) : (
              <h3
                key={index}
                className={cn(
                  large ? "text-2xl" : "text-lg",
                  "border-l-4 border-sun pt-2 pl-3 text-ink",
                )}
              >
                <Runs runs={block.runs} />
              </h3>
            );
          case "paragraph":
            return (
              <p key={index} className="text-ink">
                <Runs runs={block.runs} />
              </p>
            );
          case "bullets":
            return (
              <ul key={index} className="list-disc space-y-1.5 pl-6 text-ink marker:text-primary">
                {block.items.map((item, i) => (
                  <li key={i}>
                    <Runs runs={item.runs} />
                  </li>
                ))}
              </ul>
            );
          case "steps":
            return (
              <ol
                key={index}
                className="list-decimal space-y-1.5 pl-6 text-ink marker:font-bold marker:text-primary"
              >
                {block.items.map((item, i) => (
                  <li key={i}>
                    <Runs runs={item.runs} />
                  </li>
                ))}
              </ol>
            );
        }
      })}
    </div>
  );
}
