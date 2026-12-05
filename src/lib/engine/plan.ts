import { ADVICE } from "@/data/advice";
import { getDestination } from "@/data/destinations";
import {
  MED_INTERACTIONS,
  MEDICATIONS,
  PLAN_INTERACTIONS,
  type PlanItemId,
} from "@/data/interactions";
import { MALARIA_DRUGS } from "@/data/malariaDrugs";
import { DATA_VERIFIED_ON } from "@/data/sources";

import { addDays, daysBetween } from "./dates";
import { buildMalaria } from "./malaria";
import type {
  AdviceSection,
  DrugId,
  Interaction,
  MalariaDestination,
  Plan,
  TravelCase,
  VaccineItem,
} from "./types";
import { buildVaccines } from "./vaccines";

const PLAN_ITEM_NAMES: Record<Exclude<PlanItemId, DrugId>, string> = {
  "typhoid-oral": "Oral typhoid vaccine (Ty21a)",
  "cholera-oral": "Oral cholera vaccine (Vaxchora)",
  rabies: "Rabies vaccine",
};

function itemName(id: PlanItemId): string {
  return id in MALARIA_DRUGS
    ? MALARIA_DRUGS[id as DrugId].name
    : PLAN_ITEM_NAMES[id as keyof typeof PLAN_ITEM_NAMES];
}

function planItems(vaccines: VaccineItem[], malaria: MalariaDestination[]): Set<PlanItemId> {
  const set = new Set<PlanItemId>();
  for (const m of malaria)
    for (const area of m.areas)
      for (const o of area.options) if (o.status !== "excluded") set.add(o.drug);
  const active = (id: string) =>
    vaccines.find((v) => v.id === id && v.tier !== "not-indicated" && !v.alreadyHad);
  const typhoid = active("typhoid");
  if (typhoid?.schedules.some((s) => s.label.startsWith("Ty21a"))) set.add("typhoid-oral");
  if (active("cholera")?.schedules.length) set.add("cholera-oral");
  if (active("rabies")) set.add("rabies");
  return set;
}

export function buildInteractions(
  c: TravelCase,
  vaccines: VaccineItem[],
  malaria: MalariaDestination[],
): Interaction[] {
  const items = planItems(vaccines, malaria);
  const meds = new Set(c.patient.meds);
  const out: Interaction[] = [];
  for (const rule of MED_INTERACTIONS) {
    if (!items.has(rule.planItem)) continue;
    for (const med of rule.meds) {
      if (!meds.has(med)) continue;
      out.push({
        id: `${rule.id}:${med}`,
        planItem: itemName(rule.planItem),
        other: MEDICATIONS.find((m) => m.id === med)?.label ?? med,
        severity: rule.severity,
        summary: rule.summary,
        action: rule.action,
        citation: rule.citation,
      });
    }
  }
  for (const rule of PLAN_INTERACTIONS) {
    if (!items.has(rule.a) || !items.has(rule.b)) continue;
    out.push({
      id: rule.id,
      planItem: itemName(rule.a),
      other: `${itemName(rule.b)} (if both are used)`,
      severity: rule.severity,
      summary: rule.summary,
      action: rule.action,
      citation: rule.citation,
    });
  }
  const rank = { avoid: 0, caution: 1, timing: 2 } as const;
  return out.sort((a, b) => rank[a.severity] - rank[b.severity]);
}

function buildAdvice(c: TravelCase): AdviceSection[] {
  const ids: (keyof typeof ADVICE)[] = ["notices", "food-water", "insects"];
  if (c.activities.includes("high-altitude")) ids.push("altitude");
  return ids.map((id) => {
    const a = ADVICE[id];
    return {
      id,
      title: a.title,
      traveler: a.traveler,
      clinician: a.clinician,
      citations: a.citations,
    };
  });
}

/** The whole deterministic plan. Pure: same case and date in, same plan out. */
export function buildPlan(c: TravelCase, today: string): Plan {
  const vaccines = buildVaccines(c, today);
  const malaria = buildMalaria(c);
  const interactions = buildInteractions(c, vaccines, malaria);
  const destinations = c.stops.flatMap((s) => {
    const d = getDestination(s.slug);
    return d ? [{ slug: d.slug, name: d.name, region: s.region, cdcUrl: d.cdcUrl }] : [];
  });

  const alerts: string[] = [];
  const lead = daysBetween(today, c.departureDate);
  if (lead < 0) alerts.push("The departure date is in the past. Check the dates.");
  else if (lead < 14)
    alerts.push(
      `Departure is in ${lead} day${lead === 1 ? "" : "s"}: some vaccine series and malaria start times cannot be met in full. Late items are flagged.`,
    );
  for (const s of c.stops) {
    const d = getDestination(s.slug);
    if (d && d.unclassified.length > 0)
      alerts.push(
        `${d.name}: part of the CDC page could not be read into rules (${d.unclassified.join(", ")}). Check the CDC destination page.`,
      );
  }
  const pregnantNoOption =
    c.patient.pregnant &&
    malaria.some((m) =>
      m.areas.some((a) => !a.noChemoprophylaxis && a.options.every((o) => o.status === "excluded")),
    );
  if (pregnantNoOption)
    alerts.push(
      "No CDC-listed malaria option remains for this pregnant traveler in at least one area. Review the CDC Malaria chapter (pregnancy section) and consider specialist advice.",
    );
  if (
    malaria.some((m) =>
      m.areas.some(
        (a) =>
          !a.noChemoprophylaxis &&
          a.options.length > 0 &&
          a.options.every((o) => o.status === "excluded"),
      ),
    ) &&
    !pregnantNoOption
  )
    alerts.push(
      "Every CDC-listed malaria option is excluded for this patient in at least one area. Review the exclusions and consider specialist advice.",
    );

  return {
    generatedOn: today,
    departureDate: c.departureDate,
    returnDate: addDays(c.departureDate, c.tripLengthDays),
    destinations,
    vaccines,
    malaria,
    interactions,
    advice: buildAdvice(c),
    alerts,
    dataVerifiedOn: DATA_VERIFIED_ON,
  };
}
