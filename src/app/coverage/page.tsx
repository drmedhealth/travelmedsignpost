import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";

import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { ADVICE } from "@/data/advice";
import { DESTINATIONS } from "@/data/destinations";
import { MED_INTERACTIONS, PLAN_INTERACTIONS } from "@/data/interactions";
import { MALARIA_DRUGS } from "@/data/malariaDrugs";
import { DATA_VERIFIED_ON, SOURCES } from "@/data/sources";
import { VACCINES } from "@/data/vaccines";
import { formatDate } from "@/lib/engine/dates";
import { REPO_URL } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Coverage and sources",
  description:
    "Which destinations and rules TravelMedSignpost covers, the official sources behind them, the dates they were verified, and the known gaps.",
  alternates: { canonical: "/coverage" },
};

function range(dates: (string | null)[]): string {
  const sorted = dates.filter((d): d is string => d !== null).sort();
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  if (!first || !last) return "not stated";
  return first === last ? formatDate(first) : `${formatDate(first)} to ${formatDate(last)}`;
}

const GAPS = [
  "Antarctica and the United States have no rows in the CDC by-country data used here, so they are not listed.",
  "Malaria transmission areas are shown as CDC's text. The app does not decide whether a region you type falls inside them; you match the itinerary to the areas.",
  "One destination (Iran) has no 'last updated' date on its CDC malaria row; Liechtenstein has a row the parser could not classify, which is shown as CDC text.",
  "Hepatitis B schedules: only the CDC-listed products and dose counts are shown. Exact intervals for each brand say 'per package insert' because they were not verified for this release.",
  "Tick-borne encephalitis: flagged where CDC lists it, but no start-by date is computed.",
  "The Yellow Book high-altitude chapter could only be partly verified; altitude advice is limited to general points from it.",
  "Travel Health Notices and outbreaks change often and are not copied into the app. Always check the live CDC notices page.",
  "Yellow fever entry requirements are summarised from CDC pages and can change at short notice; confirm with the destination's current rules.",
  "The interaction table is curated, not exhaustive. A missing interaction does not mean none exists; check the full label or an interaction checker.",
];

export default function CoveragePage() {
  const countries = DESTINATIONS.length;
  const malaria = DESTINATIONS.filter((d) => d.malaria !== null);
  const yf = DESTINATIONS.map((d) => d.yellowFever?.cdcLevel ?? null);
  const yfRecommended = yf.filter((l) => l === "recommended").length;
  const yfGenerallyNot = yf.filter((l) => l === "generally-not").length;
  const yfRequired = DESTINATIONS.filter(
    (d) => d.yellowFever?.requiredForAllArrivals || d.yellowFever?.requiredFromRiskCountries,
  ).length;

  const counts = [
    { label: "Destinations", value: countries, note: "from CDC Travelers' Health pages" },
    { label: "With malaria prevention", value: malaria.length, note: "areas, resistance and CDC-listed drugs" },
    { label: "Yellow fever recommended", value: yfRecommended, note: `plus ${yfGenerallyNot} 'generally not recommended'` },
    { label: "Yellow fever entry rules", value: yfRequired, note: "require proof for some or all arrivals" },
    { label: "Vaccine rules", value: Object.keys(VACCINES).length, note: "with schedules and cautions" },
    { label: "Malaria drug rules", value: Object.keys(MALARIA_DRUGS).length, note: "dosing, timing and contraindications" },
    {
      label: "Interaction rules",
      value: MED_INTERACTIONS.length + PLAN_INTERACTIONS.length,
      note: `${MED_INTERACTIONS.length} medicine and ${PLAN_INTERACTIONS.length} within-plan`,
    },
    { label: "Advice sections", value: Object.keys(ADVICE).length, note: "food and water, insects, altitude, notices" },
  ];

  return (
    <PageShell>
      <PageHeader
        eyebrow="Coverage"
        title="What is covered, and where it comes from"
        lead={
          <>
            Rules data verified on <strong className="text-ink">{formatDate(DATA_VERIFIED_ON)}</strong>.
            TravelMedSignpost summarises and cites free online CDC content and FDA drug labels. It
            is not affiliated with CDC.
          </>
        }
      />
      <div className="container-page space-y-14 py-12 sm:py-16">
        <section aria-labelledby="counts-title">
          <h2 id="counts-title" className="text-3xl">
            Counts
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="coverage-counts">
            {counts.map((c) => (
              <li key={c.label} className="card p-5">
                <p className="font-display text-4xl font-extrabold">{c.value}</p>
                <p className="mt-1 font-bold">{c.label}</p>
                <p className="text-sm text-muted">{c.note}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="dates-title">
          <h2 id="dates-title" className="text-3xl">
            Data dates
          </h2>
          <ul className="mt-4 space-y-2 text-[15px]">
            <li>
              <strong>Verified for this release:</strong> {formatDate(DATA_VERIFIED_ON)} (every
              source page was fetched and checked on this date).
            </li>
            <li>
              <strong>CDC malaria rows last updated:</strong> {range(malaria.map((d) => d.malaria?.cdcUpdated ?? null))}
            </li>
            <li>
              <strong>CDC yellow fever rows last updated:</strong>{" "}
              {range(DESTINATIONS.map((d) => d.yellowFever?.cdcUpdated ?? null))}
            </li>
          </ul>
        </section>

        <section aria-labelledby="sources-title">
          <h2 id="sources-title" className="text-3xl">
            Sources
          </h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {Object.values(SOURCES).map((s) => (
              <li key={s.id} className="rounded-2xl border border-line/25 bg-surface p-4">
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-start gap-1.5 font-semibold text-primary underline decoration-primary/30 underline-offset-2 [overflow-wrap:anywhere]"
                >
                  <ExternalLink aria-hidden className="mt-1 size-3.5 shrink-0" />
                  {s.title}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <p className="mt-1 text-sm text-muted">
                  {s.publisher} · verified {formatDate(s.verifiedOn)}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">
            The CDC Yellow Book print edition is published by Oxford University Press. This app uses
            only the free online CDC content, summarised in our own words and cited.
          </p>
        </section>

        <section aria-labelledby="gaps-title">
          <h2 id="gaps-title" className="text-3xl">
            Coverage gaps
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px]">
            {GAPS.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="report-title" className="card p-6">
          <h2 id="report-title" className="text-2xl">
            Found a rule that is wrong or out of date?
          </h2>
          <p className="mt-2 text-[15px]">
            Open a{" "}
            <a
              className="font-semibold text-primary underline"
              href={`${REPO_URL}/issues/new?template=rules_correction.yml`}
              target="_blank"
              rel="noreferrer"
            >
              Rules correction issue
            </a>{" "}
            with the rule, the official source and section that says otherwise, and the date you
            checked it. No patient details, please.
          </p>
        </section>
      </div>
    </PageShell>
  );
}
