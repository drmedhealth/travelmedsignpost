"use client";

import {
  AlertOctagon,
  AlertTriangle,
  BadgeCheck,
  Bug,
  CalendarClock,
  ClipboardCopy,
  ExternalLink,
  Pill,
  Printer,
  ShieldAlert,
  Syringe,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { HandoutBlocks } from "@/components/ui/HandoutBlocks";
import { Notice } from "@/components/ui/Notice";
import { Segmented } from "@/components/ui/Segmented";
import { SOURCES } from "@/data/sources";
import { formatDate } from "@/lib/engine/dates";
import { planToHandout } from "@/lib/engine/handout";
import { planToNote, tierLabel } from "@/lib/engine/note";
import type {
  DrugAssessment,
  DrugId,
  Interaction,
  MalariaDestination,
  Plan,
  Tier,
  TravelCase,
  VaccineItem,
} from "@/lib/engine/types";
import { cn } from "@/lib/utils/cn";
import { usePlanStore } from "@/stores/planStore";

import { AiPanel } from "./AiPanel";
import { CitationLink, CitationList, VerifiedStamp } from "./Citations";
import { BoardingPass, StartByTimeline } from "./TravelPass";

const TIER_STAMP: Record<Tier, string> = {
  required: "stamp-required",
  recommended: "stamp-recommended",
  consider: "stamp-consider",
  routine: "stamp-routine",
  "not-indicated": "stamp-routine",
};

/** Passport-stamp badge for a vaccine tier; it "presses" in when the plan appears. */
function TierBadge({ tier }: { tier: Tier }) {
  return (
    <span className={cn("stamp stamp-press shrink-0", TIER_STAMP[tier])}>{tierLabel(tier)}</span>
  );
}

function VaccineCard({ v }: { v: VaccineItem }) {
  const contraindicated = v.cautions.filter((c) => c.level === "contraindicated");
  const precautions = v.cautions.filter((c) => c.level === "precaution");
  return (
    <article className="card p-5" data-testid={`vaccine-${v.id}`}>
      <header className="flex flex-wrap items-center gap-2">
        <TierBadge tier={v.tier} />
        {v.live && (
          <span className="rounded-full border border-pop/50 px-2 py-0.5 text-[11px] font-bold text-pop-ink">
            LIVE
          </span>
        )}
        {v.alreadyHad && (
          <span className="inline-flex items-center gap-1 rounded-full bg-ok-soft px-2 py-0.5 text-[11px] font-bold text-ok">
            <BadgeCheck aria-hidden className="size-3.5" /> Documented already
          </span>
        )}
        <h4 className="w-full font-display text-lg font-extrabold sm:w-auto">{v.name}</h4>
      </header>
      <ul className="mt-2 space-y-1 text-sm text-ink/90">
        {v.reasons.map((r) => (
          <li key={r} className="[overflow-wrap:anywhere]">
            {r}
          </li>
        ))}
      </ul>

      {contraindicated.length > 0 && (
        <div
          className="mt-3 rounded-2xl border border-danger/40 bg-danger-soft p-3 text-sm"
          role="note"
        >
          <p className="flex items-center gap-1.5 font-bold text-danger">
            <AlertOctagon aria-hidden className="size-4" /> Contraindicated for this patient
          </p>
          <ul className="mt-1 space-y-1.5">
            {contraindicated.map((c) => (
              <li key={c.text}>
                {c.text} <CitationLink citation={c.citation} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {precautions.length > 0 && (
        <div
          className="mt-3 rounded-2xl border border-warn/40 bg-warn-soft p-3 text-sm"
          role="note"
        >
          <p className="flex items-center gap-1.5 font-bold text-warn">
            <AlertTriangle aria-hidden className="size-4" /> Precautions
          </p>
          <ul className="mt-1 space-y-1.5">
            {precautions.map((c) => (
              <li key={c.text}>
                {c.text} <CitationLink citation={c.citation} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {v.schedules.length > 0 && (
        <ul className="mt-3 space-y-2">
          {v.schedules.map((s, i) => (
            <li key={s.label} className="rounded-2xl bg-surface-2 p-3 text-sm">
              <p className="font-semibold">
                {i > 0 && v.id === "hepA" && (
                  <span className="mr-1 font-normal text-muted">
                    Alternative (combined hepatitis A and B):
                  </span>
                )}
                {s.label}
              </p>
              <p className="text-ink/85">{s.doses}</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                <CalendarClock aria-hidden className="size-4 text-primary" />
                {s.startBy ? (
                  <span
                    className={cn("font-mono font-medium", s.late ? "text-danger" : "text-ink")}
                  >
                    Start by {formatDate(s.startBy)}
                    {s.late ? " (this date has passed)" : ""}
                  </span>
                ) : (
                  <span className="font-bold">No fixed lead time</span>
                )}
                <span className="text-muted">{s.timingNote}</span>
              </p>
              <CitationLink citation={s.citation} className="mt-1" />
            </li>
          ))}
        </ul>
      )}
      {v.notes.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm text-muted">
          {v.notes.map((n) => (
            <li key={n} className="[overflow-wrap:anywhere]">
              • {n}
            </li>
          ))}
        </ul>
      )}
      <CitationList citations={v.citations} />
    </article>
  );
}

const STATUS_STYLE = {
  suitable: "border-ok/40 bg-ok-soft",
  caution: "border-warn/40 bg-warn-soft",
  excluded: "border-danger/30 bg-surface-2 opacity-90",
} as const;
const STATUS_LABEL = { suitable: "Suitable", caution: "Caution", excluded: "Excluded" } as const;

function DrugCard({ o }: { o: DrugAssessment }) {
  return (
    <li
      className={cn("rounded-2xl border p-3 text-sm", STATUS_STYLE[o.status])}
      data-testid={`drug-${o.drug}`}
    >
      <p className="flex flex-wrap items-center gap-2">
        <span className="font-display font-extrabold">{o.name}</span>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[11px] font-extrabold uppercase",
            o.status === "suitable" && "bg-ok text-on-navy dark:text-navy-deep",
            o.status === "caution" && "bg-warn text-on-navy dark:text-navy-deep",
            o.status === "excluded" && "bg-danger text-on-navy dark:text-navy-deep",
          )}
        >
          {STATUS_LABEL[o.status]}
        </span>
      </p>
      {o.reasons.length > 0 && (
        <ul className="mt-1 space-y-1">
          {o.reasons.map((r) => (
            <li key={r.text}>
              {r.text} <CitationLink citation={r.citation} />
            </li>
          ))}
        </ul>
      )}
      {o.status !== "excluded" && (
        <div className="mt-2 space-y-0.5 text-ink/90">
          <p>
            <span className="font-semibold">Adult:</span> {o.adultDose}
          </p>
          {o.childDose && <p className="font-semibold">{o.childDose}</p>}
          <p>
            <span className="font-semibold">Start:</span> {formatDate(o.startDate)} (
            {o.startText.toLowerCase()})
          </p>
          <p>
            <span className="font-semibold">Stop:</span> {formatDate(o.stopDate)} (
            {o.stopText.toLowerCase()})
          </p>
          {o.notes.map((n) => (
            <p key={n} className="text-muted">
              {n}
            </p>
          ))}
        </div>
      )}
    </li>
  );
}

function MalariaCard({ m }: { m: MalariaDestination }) {
  return (
    <article className="card p-5" data-testid={`malaria-${m.slug}`}>
      <header className="flex flex-wrap items-center gap-2">
        <h4 className="font-display text-lg font-extrabold">{m.name}</h4>
        {m.hasRisk ? (
          <span className="rounded-full bg-pop px-2.5 py-0.5 text-xs font-extrabold text-navy-deep uppercase">
            Malaria risk listed
          </span>
        ) : (
          <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-bold text-muted">
            No malaria row
          </span>
        )}
      </header>
      {!m.hasRisk ? (
        <p className="mt-2 text-sm text-ink/85">
          The CDC destination page lists no malaria prevention recommendation for {m.name}.{" "}
          <a className="font-semibold underline" href={m.cdcUrl} target="_blank" rel="noreferrer">
            See the CDC destination page
          </a>
          .
        </p>
      ) : (
        <>
          <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-3">
            <div className="sm:col-span-3">
              <dt className="font-semibold">Transmission areas (CDC table)</dt>
              <dd>
                <ul className="list-disc pl-5">
                  {m.transmissionAreas.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Drug resistance</dt>
              <dd>{m.resistance.join("; ")}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-semibold">Species</dt>
              <dd>{m.species.join("; ")}</dd>
            </div>
          </dl>
          {m.areas.map((a, i) => (
            <div key={i} className="mt-4">
              <p className="text-sm font-bold">{a.area ?? "CDC-listed chemoprophylaxis"}</p>
              {a.noChemoprophylaxis ? (
                <p className="mt-1 text-sm text-ink/85">
                  No chemoprophylaxis recommended: insect bite precautions and mosquito avoidance
                  only.
                </p>
              ) : (
                <ul className="mt-2 grid gap-2 md:grid-cols-2">
                  {a.options.map((o) => (
                    <DrugCard key={o.drug} o={o} />
                  ))}
                </ul>
              )}
            </div>
          ))}
          <p className="mt-3 text-xs text-muted">
            Dates assume exposure from departure to return; adjust to the days actually spent in
            risk areas. {m.cdcUpdated ? `CDC table updated ${formatDate(m.cdcUpdated)}.` : ""}
          </p>
        </>
      )}
      <CitationList citations={m.citations} />
    </article>
  );
}

const SEVERITY_STYLE = {
  avoid: "border-danger/40 bg-danger-soft",
  caution: "border-warn/40 bg-warn-soft",
  timing: "border-primary/30 bg-sky-soft",
} as const;

function InteractionList({ items }: { items: Interaction[] }) {
  if (items.length === 0)
    return (
      <Notice tone="ok" title="No flags from the curated table">
        None of the selected medicines match a label-verified interaction with the options in this
        plan. The table is small; check the full labels for anything else the patient takes.
      </Notice>
    );
  return (
    <ul className="space-y-2" data-testid="interactions">
      {items.map((i) => (
        <li key={i.id} className={cn("rounded-2xl border p-4 text-sm", SEVERITY_STYLE[i.severity])}>
          <p className="font-display font-extrabold">
            <span className="mr-2 rounded-full bg-navy px-2 py-0.5 text-[11px] text-on-navy uppercase dark:bg-sun dark:text-sun-ink">
              {i.severity}
            </span>
            {i.planItem} + {i.other}
          </p>
          <p className="mt-1">{i.summary}</p>
          <p className="mt-1 font-semibold">{i.action}</p>
          <CitationLink citation={i.citation} className="mt-1" />
        </li>
      ))}
    </ul>
  );
}

function SectionTitle({ icon: Icon, children }: { icon: typeof Syringe; children: string }) {
  return (
    <h3 className="flex items-center gap-2 font-display text-2xl font-extrabold">
      <span className="inline-flex size-9 items-center justify-center rounded-xl bg-sun text-sun-ink shadow-soft">
        <Icon aria-hidden className="size-5" />
      </span>
      {children}
    </h3>
  );
}

export function PlanView({ plan, travelCase }: { plan: Plan; travelCase: TravelCase }) {
  const chosen = usePlanStore((s) => s.chosenDrug);
  const setChosen = usePlanStore((s) => s.setChosenDrug);
  const [view, setView] = useState<"clinician" | "handout">("clinician");

  const choices = useMemo(() => {
    const seen = new Map<DrugId, string>();
    for (const m of plan.malaria)
      for (const a of m.areas)
        for (const o of a.options) if (o.status !== "excluded") seen.set(o.drug, o.name);
    return [...seen.entries()];
  }, [plan]);
  const note = useMemo(() => planToNote(plan, chosen), [plan, chosen]);
  const handout = useMemo(() => planToHandout(plan, chosen), [plan, chosen]);

  const active = plan.vaccines.filter((v) => v.tier !== "not-indicated");
  const notIndicated = plan.vaccines.filter((v) => v.tier === "not-indicated");

  const print = (target: "clinician" | "handout") => {
    setView(target);
    // Let React paint the chosen view before the print dialog snapshots the page.
    requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
  };

  return (
    <section aria-labelledby="plan-title" className="mt-10 space-y-6" data-testid="plan">
      <BoardingPass plan={plan}>
        <button
          type="button"
          className="btn-primary btn-sm"
          data-testid="copy-note"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(note);
              toast.success("Plan copied as a note with citations");
            } catch {
              toast.error("Copy was blocked by the browser");
            }
          }}
        >
          <ClipboardCopy aria-hidden className="size-4" /> Copy as note
        </button>
        <button type="button" className="btn-outline btn-sm" onClick={() => print("clinician")}>
          <Printer aria-hidden className="size-4" /> Print plan
        </button>
        <button type="button" className="btn-outline btn-sm" onClick={() => print("handout")}>
          <Printer aria-hidden className="size-4" /> Print traveler handout
        </button>
      </BoardingPass>

      <div className="no-print space-y-3">
        <Notice tone="warn" title="Decision support: the treating clinician must review this plan">
          Outbreaks change often.{" "}
          <a
            className="font-semibold underline"
            href={SOURCES["cdc-notices"].url}
            target="_blank"
            rel="noreferrer"
          >
            Check current CDC Travel Health Notices
          </a>{" "}
          for every destination before finalizing. TravelMedSignpost is not affiliated with or
          endorsed by CDC.
        </Notice>
        {plan.alerts.map((a) => (
          <Notice key={a} tone="danger" title="Check this" role="alert">
            {a}
          </Notice>
        ))}
        <VerifiedStamp date={plan.dataVerifiedOn} />
      </div>

      <div className="no-print flex flex-wrap items-center gap-3">
        <Segmented
          label="Plan view"
          value={view}
          onChange={setView}
          options={[
            { value: "clinician", label: "Clinician plan" },
            { value: "handout", label: "Traveler handout" },
          ]}
        />
        {choices.length > 0 && (
          <label className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            Malaria medicine chosen
            <select
              className="input w-auto py-1.5"
              value={chosen ?? ""}
              onChange={(e) => setChosen((e.target.value || null) as DrugId | null)}
              data-testid="chosen-drug"
            >
              <option value="">Not chosen yet</option>
              {choices.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {view === "clinician" ? (
        <div className="print-sheet space-y-8">
          <div className="hidden print:block">
            <p className="text-xl font-bold">TravelMedSignpost: pre-travel plan (clinician)</p>
            <p className="text-sm">
              {plan.destinations
                .map((d) => (d.region ? `${d.name} (${d.region})` : d.name))
                .join(" → ")}{" "}
              · {formatDate(plan.departureDate)} to {formatDate(plan.returnDate)}. Decision support;
              the treating clinician must review. Rules data verified{" "}
              {formatDate(plan.dataVerifiedOn)}. Check current CDC Travel Health Notices:{" "}
              {SOURCES["cdc-notices"].url}
            </p>
          </div>

          <div className="no-print">
            <StartByTimeline plan={plan} chosen={chosen} />
          </div>

          <section className="space-y-4">
            <SectionTitle icon={Syringe}>Vaccines</SectionTitle>
            <div className="grid gap-4 xl:grid-cols-2">
              {active.map((v) => (
                <VaccineCard key={v.id} v={v} />
              ))}
            </div>
            {notIndicated.length > 0 && (
              <details className="card p-5">
                <summary className="cursor-pointer font-display font-bold">
                  Not indicated for this itinerary as entered ({notIndicated.length})
                </summary>
                <ul className="mt-3 space-y-3 text-sm">
                  {notIndicated.map((v) => (
                    <li key={v.id}>
                      <p className="font-semibold">{v.name}</p>
                      {v.reasons.map((r) => (
                        <p key={r} className="[overflow-wrap:anywhere] text-ink/85">
                          {r}
                        </p>
                      ))}
                      {v.notes.map((n) => (
                        <p key={n} className="[overflow-wrap:anywhere] text-muted">
                          • {n}
                        </p>
                      ))}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>

          <section className="space-y-4">
            <SectionTitle icon={Bug}>Malaria</SectionTitle>
            {plan.malaria.map((m) => (
              <MalariaCard key={m.slug} m={m} />
            ))}
          </section>

          <section className="space-y-4">
            <SectionTitle icon={Pill}>Interaction checks</SectionTitle>
            <InteractionList items={plan.interactions} />
          </section>

          <section className="space-y-4">
            <SectionTitle icon={ShieldAlert}>Other advice</SectionTitle>
            <div className="grid gap-4 md:grid-cols-2">
              {plan.advice.map((a) => (
                <article key={a.id} className="card p-5 text-sm">
                  <h4 className="font-display text-lg font-extrabold">{a.title}</h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    {[...a.traveler, ...a.clinician].map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                  <CitationList citations={a.citations} />
                </article>
              ))}
            </div>
            <ul className="flex flex-wrap gap-2 text-sm">
              {plan.destinations.map((d) => (
                <li key={d.slug}>
                  <a
                    href={d.cdcUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="chip no-underline hover:border-primary"
                  >
                    <ExternalLink aria-hidden className="size-3.5" /> CDC page: {d.name}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : (
        <div className="print-sheet card p-6 sm:p-8" data-testid="handout">
          <HandoutBlocks text={handout} large />
        </div>
      )}

      <div className="no-print">
        <AiPanel travelCase={travelCase} plan={plan} chosen={chosen} handout={handout} />
      </div>
    </section>
  );
}
