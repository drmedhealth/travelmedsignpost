import { ExternalLink } from "lucide-react";

import { SOURCES, type Citation } from "@/data/sources";
import { formatDate } from "@/lib/engine/dates";
import { cn } from "@/lib/utils/cn";

/** One citation: source title, exact section and a link to the official page. */
export function CitationLink({ citation, className }: { citation: Citation; className?: string }) {
  const s = SOURCES[citation.source];
  return (
    <a
      href={s.url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "inline-flex max-w-full items-start gap-1 text-xs leading-snug font-semibold text-primary underline decoration-primary/30 underline-offset-2 hover:decoration-primary",
        className,
      )}
      data-testid="citation"
    >
      <ExternalLink aria-hidden className="mt-px size-3 shrink-0" />
      <span className="[overflow-wrap:anywhere]">
        {s.title} · {citation.section}
        <span className="sr-only"> (opens in a new tab)</span>
      </span>
    </a>
  );
}

export function CitationList({
  citations,
  label = "Sources",
}: {
  citations: Citation[];
  label?: string;
}) {
  const unique = citations.filter(
    (c, i) => citations.findIndex((x) => x.source === c.source && x.section === c.section) === i,
  );
  if (unique.length === 0) return null;
  return (
    <div className="mt-3 border-t border-line/20 pt-2">
      <p className="text-[11px] font-bold tracking-[0.12em] text-muted uppercase">{label}</p>
      <ul className="mt-1 space-y-1">
        {unique.map((c) => (
          <li key={`${c.source}-${c.section}`}>
            <CitationLink citation={c} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "Rules data verified on …" stamp with links to confirm against the official sources. */
export function VerifiedStamp({ date }: { date: string }) {
  return (
    <p className="text-sm text-muted" data-testid="verified-stamp">
      Rules data verified on <strong className="text-ink">{formatDate(date)}</strong> against{" "}
      <a
        className="font-semibold underline"
        href={SOURCES["cdc-destinations"].url}
        target="_blank"
        rel="noreferrer"
      >
        CDC Travelers&apos; Health destination pages
      </a>{" "}
      and the{" "}
      <a
        className="font-semibold underline"
        href={SOURCES["yb-by-country"].url}
        target="_blank"
        rel="noreferrer"
      >
        CDC Yellow Book by-country table
      </a>
      . Confirm against them before acting.
    </p>
  );
}
