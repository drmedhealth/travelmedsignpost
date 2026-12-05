import { MALARIA_DRUGS } from "@/data/malariaDrugs";
import { SOURCES, type Citation } from "@/data/sources";

import { formatDate } from "./dates";
import type { DrugAssessment, DrugId, Plan, Tier } from "./types";

const TIER_LABEL: Record<Tier, string> = {
  required: "REQUIRED",
  recommended: "Recommended",
  consider: "Consider",
  routine: "Routine",
  "not-indicated": "Not indicated",
};

export function tierLabel(t: Tier): string {
  return TIER_LABEL[t];
}

class Refs {
  private list: Citation[] = [];
  private keys = new Map<string, number>();
  ref(c: Citation): string {
    const key = `${c.source}|${c.section}`;
    let n = this.keys.get(key);
    if (n === undefined) {
      this.list.push(c);
      n = this.list.length;
      this.keys.set(key, n);
    }
    return `[${n}]`;
  }
  render(): string[] {
    return this.list.map((c, i) => {
      const s = SOURCES[c.source];
      return `[${i + 1}] ${s.title}, ${c.section}. ${s.url}`;
    });
  }
}

/**
 * Plain-text clinician note with numbered citations, for pasting into a record. Contains only
 * what the engine produced plus the review and data-date statements.
 */
export function planToNote(plan: Plan, chosen: DrugId | null): string {
  const r = new Refs();
  const L: string[] = [];
  L.push("PRE-TRAVEL CONSULTATION PLAN (decision support, clinician to review)");
  L.push(
    `Itinerary: ${plan.destinations
      .map((d) => (d.region ? `${d.name} (${d.region})` : d.name))
      .join(" -> ")}`,
  );
  L.push(`Departure ${formatDate(plan.departureDate)}; return ${formatDate(plan.returnDate)}.`);
  L.push("");
  for (const a of plan.alerts) L.push(`ALERT: ${a}`);
  if (plan.alerts.length) L.push("");

  L.push("VACCINES");
  for (const v of plan.vaccines.filter((x) => x.tier !== "not-indicated")) {
    const status = v.alreadyHad ? " (documented as already received)" : "";
    L.push(
      `- ${TIER_LABEL[v.tier]}: ${v.name}${status} ${v.citations[0] ? r.ref(v.citations[0]) : ""}`,
    );
    for (const reason of v.reasons) L.push(`    ${reason}`);
    for (const s of v.schedules) {
      const by = s.startBy ? ` Start by ${formatDate(s.startBy)}${s.late ? " (LATE)" : ""}.` : "";
      L.push(`    * ${s.label}: ${s.doses}.${by} ${r.ref(s.citation)}`);
    }
    for (const c of v.cautions)
      L.push(
        `    ! ${c.level === "contraindicated" ? "Contraindicated" : "Precaution"}: ${c.text} ${r.ref(c.citation)}`,
      );
    for (const n of v.notes) L.push(`    Note: ${n}`);
  }
  const notNeeded = plan.vaccines.filter((x) => x.tier === "not-indicated");
  if (notNeeded.length)
    L.push(
      `Not indicated for this itinerary as entered: ${notNeeded.map((x) => x.name).join("; ")}.`,
    );
  L.push("");

  L.push("MALARIA");
  for (const m of plan.malaria) {
    if (!m.hasRisk) {
      L.push(`- ${m.name}: no malaria prevention row on the CDC destination page.`);
      continue;
    }
    L.push(`- ${m.name} ${m.citations[0] ? r.ref(m.citations[0]) : ""}`);
    L.push(`    Areas: ${m.transmissionAreas.join(" | ")}`);
    L.push(`    Resistance: ${m.resistance.join(", ")}. Species: ${m.species.join(", ")}.`);
    for (const a of m.areas) {
      const where = a.area ?? "Risk areas";
      if (a.noChemoprophylaxis) {
        L.push(`    ${where}: no chemoprophylaxis recommended (mosquito avoidance only).`);
        continue;
      }
      const fmt = (o: DrugAssessment) =>
        `${o.name}${o.status === "excluded" ? " [excluded]" : o.status === "caution" ? " [caution]" : ""}`;
      L.push(`    ${where}: ${a.options.map(fmt).join(", ")}`);
      for (const o of a.options.filter((x) => x.status !== "suitable"))
        for (const reason of o.reasons)
          L.push(`      ${o.name}: ${reason.text} ${r.ref(reason.citation)}`);
    }
  }
  if (chosen) {
    const opt = plan.malaria
      .flatMap((m) => m.areas.flatMap((a) => a.options))
      .find((o) => o.drug === chosen);
    if (opt) {
      L.push(
        `  Chosen: ${opt.name}. ${opt.childDose ?? opt.adultDose}. ${opt.startText} (from ${formatDate(opt.startDate)}); ${opt.stopText} (until ${formatDate(opt.stopDate)}). ${r.ref(MALARIA_DRUGS[chosen].citations[1] ?? MALARIA_DRUGS[chosen].citations[0] ?? { source: "yb-malaria", section: "Table 4.10.3" })}`,
      );
    }
  }
  L.push("");

  L.push("INTERACTION CHECKS");
  if (plan.interactions.length === 0)
    L.push("- None found in the curated table for the medicines selected.");
  for (const i of plan.interactions)
    L.push(
      `- ${i.severity.toUpperCase()}: ${i.planItem} + ${i.other}. ${i.summary} ${i.action} ${r.ref(i.citation)}`,
    );
  L.push("");

  L.push("ADVICE GIVEN");
  for (const a of plan.advice)
    L.push(`- ${a.title} ${a.citations[0] ? r.ref(a.citations[0]) : ""}`);
  L.push("");
  L.push(
    `Rules data verified on ${formatDate(plan.dataVerifiedOn)} against CDC Travelers' Health, the CDC Yellow Book and FDA labels. Check current CDC Travel Health Notices: ${SOURCES["cdc-notices"].url}. Entry requirements can change. Generated by TravelMedSignpost (not affiliated with CDC) on ${formatDate(plan.generatedOn)}. The treating clinician must review this plan.`,
  );
  L.push("");
  L.push("REFERENCES");
  L.push(...r.render());
  return L.join("\n");
}
