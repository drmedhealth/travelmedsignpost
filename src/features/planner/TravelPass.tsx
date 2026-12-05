import { Plane, Syringe, Pill, Flag } from "lucide-react";
import type { ReactNode } from "react";

import { daysBetween, formatDate } from "@/lib/engine/dates";
import type { DrugId, Plan } from "@/lib/engine/types";
import { cn } from "@/lib/utils/cn";

/**
 * Itinerary as a boarding-pass ticket: stops on top, a perforated divider, and a stub with the
 * trip dates and the actions passed in as children.
 */
export function BoardingPass({ plan, children }: { plan: Plan; children: ReactNode }) {
  const daysToGo = daysBetween(plan.generatedOn, plan.departureDate);
  return (
    <div className="ticket no-print" data-testid="boarding-pass">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-navy px-5 py-3 text-on-navy sm:px-6">
        <p className="flex items-center gap-2 font-display text-sm font-extrabold tracking-[0.2em] uppercase">
          <Plane aria-hidden className="size-4 text-sun" /> Pre-travel plan
        </p>
        <p className="font-mono text-xs text-on-navy/80">
          {daysToGo > 0
            ? `${daysToGo} days to departure`
            : daysToGo === 0
              ? "Departs today"
              : "Departure date has passed"}
        </p>
      </div>
      <div className="px-5 py-5 sm:px-6">
        <h2 id="plan-title" className="sr-only">
          Pre-travel plan
        </h2>
        <ol className="flex flex-wrap items-center gap-x-3 gap-y-3">
          {plan.destinations.map((d, i) => (
            <li key={d.slug} className="flex min-w-0 items-center gap-3">
              {i > 0 && (
                <span
                  aria-hidden
                  className="h-0 w-6 border-t-2 border-dashed border-line sm:w-10"
                />
              )}
              <div className="min-w-0">
                <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
                  Stop {i + 1}
                </p>
                <p className="font-display text-2xl leading-tight font-extrabold [overflow-wrap:anywhere] sm:text-3xl">
                  {d.name}
                </p>
                {d.region && (
                  <p className="text-sm [overflow-wrap:anywhere] text-muted">{d.region}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="ticket-perf" aria-hidden />
      <div className="flex flex-col gap-4 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <dl className="flex flex-wrap gap-x-8 gap-y-2">
          <div>
            <dt className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
              Departs
            </dt>
            <dd className="font-mono text-base font-medium">{formatDate(plan.departureDate)}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
              Returns
            </dt>
            <dd className="font-mono text-base font-medium">{formatDate(plan.returnDate)}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
              Planned
            </dt>
            <dd className="font-mono text-base font-medium">{formatDate(plan.generatedOn)}</dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-2">{children}</div>
      </div>
    </div>
  );
}

export interface Milestone {
  date: string;
  label: string;
  detail: string;
  kind: "vaccine" | "malaria" | "departure";
  late: boolean;
}

/**
 * Milestones for the countdown. Each vaccine uses its primary (first-listed) schedule, so
 * hepatitis A shows the standard single-antigen series; alternatives such as combined hep A/B
 * appear only in the vaccine card. A schedule with no fixed lead time is due as soon as possible.
 */
export function timelineMilestones(plan: Plan, chosen: DrugId | null): Milestone[] {
  const items: Milestone[] = [];
  for (const v of plan.vaccines) {
    if (v.tier === "not-indicated" || v.alreadyHad) continue;
    const s = v.schedules[0];
    if (!s) continue;
    items.push({
      date: s.startBy ?? plan.generatedOn,
      label: v.name,
      detail: s.startBy ? s.label : `${s.label}: as soon as possible (no fixed lead time)`,
      kind: "vaccine",
      late: s.late,
    });
  }
  if (chosen) {
    const option = plan.malaria
      .flatMap((m) => m.areas.flatMap((a) => a.options))
      .find((o) => o.drug === chosen && o.status !== "excluded");
    if (option)
      items.push({
        date: option.startDate,
        label: `${option.name} (malaria)`,
        detail: option.startText,
        kind: "malaria",
        late: daysBetween(plan.generatedOn, option.startDate) < 0,
      });
  }
  items.sort((a, b) => a.date.localeCompare(b.date));
  items.push({
    date: plan.departureDate,
    label: "Departure",
    detail: "Wheels up",
    kind: "departure",
    late: false,
  });
  return items;
}

/** Every "start by" date in the plan on a vertical timeline that counts down to departure. */
export function StartByTimeline({ plan, chosen }: { plan: Plan; chosen: DrugId | null }) {
  const items = timelineMilestones(plan, chosen);

  const Icon = { vaccine: Syringe, malaria: Pill, departure: Flag } as const;
  return (
    <section aria-labelledby="timeline-title" className="card p-5 sm:p-6" data-testid="timeline">
      <h3 id="timeline-title" className="font-display text-2xl font-extrabold">
        Start-by countdown
      </h3>
      <p className="mt-1 text-sm text-muted">
        The latest date to start each item so it is complete before departure. Check each schedule
        below.
      </p>
      <ol className="relative mt-5 space-y-4 border-l-2 border-dashed border-line/60 pl-6">
        {items.map((m) => {
          const I = Icon[m.kind];
          const toGo = daysBetween(m.date, plan.departureDate);
          return (
            <li key={`${m.kind}-${m.label}`} className="relative">
              <span
                aria-hidden
                className={cn(
                  "absolute top-0.5 -left-[38px] inline-flex size-7 items-center justify-center rounded-full ring-4 ring-surface",
                  m.kind === "departure"
                    ? "bg-sun text-sun-ink"
                    : m.late
                      ? "bg-danger-soft text-danger"
                      : "bg-sky-soft text-primary",
                )}
              >
                <I className="size-3.5" />
              </span>
              <p className="flex flex-wrap items-baseline gap-x-3">
                <span className={cn("font-mono text-sm font-medium", m.late && "text-danger")}>
                  {formatDate(m.date)}
                </span>
                {m.kind !== "departure" && (
                  <span className="font-mono text-xs text-muted">T-{toGo} days</span>
                )}
                {m.late && <span className="text-xs font-bold text-danger">Date has passed</span>}
              </p>
              <p className="font-display font-bold">{m.label}</p>
              <p className="text-sm [overflow-wrap:anywhere] text-muted">{m.detail}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
