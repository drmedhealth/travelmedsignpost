import { getDestination, type CdcListedDrug } from "@/data/destinations";
import { MALARIA_DRUGS } from "@/data/malariaDrugs";
import type { Citation } from "@/data/sources";

import { addDays } from "./dates";
import type { DrugAssessment, DrugId, MalariaDestination, Patient, TravelCase } from "./types";

const T2: Citation = { source: "yb-malaria", section: "Table 4.10.2 (prescribing considerations)" };
const PREG: Citation = { source: "yb-malaria", section: "Chemoprophylaxis during pregnancy" };
const BF: Citation = { source: "yb-malaria", section: "Chemoprophylaxis during breastfeeding" };

type Reason = DrugAssessment["reasons"][number];

/** Patient-specific exclusions and cautions for one drug. Order: hard stops first. */
function evaluate(
  drug: DrugId,
  p: Patient,
): { excluded: Reason[]; caution: Reason[]; info: Reason[] } {
  const excluded: Reason[] = [];
  const caution: Reason[] = [];
  const info: Reason[] = [];
  const weight = p.weightKg;
  switch (drug) {
    case "atovaquone-proguanil":
      if (p.severeRenalImpairment)
        excluded.push({
          text: "Contraindicated for prophylaxis with severe renal impairment (creatinine clearance <30 mL/min).",
          citation: {
            source: "label-malarone",
            section: "2.3 Renal Impairment; 4 Contraindications",
          },
        });
      if (weight !== null && weight < 5)
        excluded.push({ text: "Not recommended for children under 5 kg.", citation: T2 });
      if (p.pregnant)
        caution.push({
          text: "Not recommended in pregnancy unless other options are not feasible.",
          citation: PREG,
        });
      if (p.breastfeeding)
        caution.push({
          text: "Not recommended when breastfeeding an infant under 5 kg.",
          citation: BF,
        });
      break;
    case "chloroquine":
    case "hydroxychloroquine":
      if (p.psoriasis)
        caution.push({
          text: "May precipitate a severe attack of psoriasis; use only if the benefit outweighs the risk.",
          citation: { source: "label-chloroquine", section: "Precautions: Worsening of Psoriasis" },
        });
      if (p.pregnant)
        info.push({
          text: "Can be used in pregnancy where chloroquine-resistant P. falciparum has not been reported.",
          citation: PREG,
        });
      break;
    case "doxycycline":
      if (p.ageYears < 8)
        excluded.push({ text: "Contraindicated in children under 8 years.", citation: T2 });
      if (p.pregnant) excluded.push({ text: "Contraindicated in pregnancy.", citation: PREG });
      if (p.allergies.includes("tetracycline"))
        excluded.push({ text: "Contraindicated with tetracycline allergy.", citation: T2 });
      if (p.breastfeeding)
        info.push({
          text: "Risk to a breastfed infant is considered remote, though data are limited.",
          citation: BF,
        });
      break;
    case "mefloquine":
      if (p.psychiatric !== "none")
        excluded.push({
          text: "Contraindicated with active or recent depression, generalized anxiety disorder, psychosis, schizophrenia or other major psychiatric disorders.",
          citation: T2,
        });
      if (p.seizureHistory)
        excluded.push({ text: "Contraindicated with a history of seizures.", citation: T2 });
      if (p.cardiacConduction)
        excluded.push({
          text: "Not recommended with cardiac conduction abnormalities.",
          citation: T2,
        });
      if (p.allergies.includes("mefloquine-quinine"))
        excluded.push({
          text: "Contraindicated with allergy to mefloquine or related compounds (quinine, quinidine).",
          citation: T2,
        });
      if (p.pregnant)
        info.push({
          text: "In chloroquine-resistant areas, mefloquine is the only medication CDC recommends in pregnancy.",
          citation: PREG,
        });
      break;
    case "primaquine":
    case "tafenoquine": {
      const label: Citation =
        drug === "primaquine"
          ? { source: "label-primaquine", section: "Contraindications" }
          : { source: "label-arakoda", section: "4 Contraindications" };
      if (p.g6pd === "deficient")
        excluded.push({
          text: "Contraindicated with G6PD deficiency (risk of life-threatening hemolysis).",
          citation: label,
        });
      else if (p.g6pd === "unknown")
        excluded.push({
          text: "Requires a documented normal quantitative G6PD test before prescribing; status is unknown.",
          citation: T2,
        });
      if (p.pregnant) excluded.push({ text: "Should not be used in pregnancy.", citation: PREG });
      if (p.breastfeeding)
        caution.push({
          text: "Contraindicated while breastfeeding unless the infant has a documented normal G6PD level.",
          citation: BF,
        });
      if (drug === "tafenoquine") {
        if (p.ageYears < 18)
          excluded.push({
            text: "Indicated only for patients 18 and older.",
            citation: { source: "label-arakoda", section: "1 Indications and Usage" },
          });
        if (p.psychiatric === "psychosis")
          excluded.push({
            text: "Contraindicated with a history of psychotic disorders or current psychotic symptoms.",
            citation: { source: "label-arakoda", section: "4 Contraindications" },
          });
      }
      break;
    }
  }
  return { excluded, caution, info };
}

function childDose(drug: DrugId, p: Patient): string | null {
  if (p.ageYears >= 18) return null;
  const rule = MALARIA_DRUGS[drug];
  if (drug === "tafenoquine") return null;
  if (p.weightKg === null)
    return `Child: ${rule.pediatricBasis}. Enter weight to see the CDC band.`;
  const w = p.weightKg;
  if (rule.pediatricBands) {
    const band = rule.pediatricBands.find(
      (b, i) => (i === 0 ? w >= b.minKg : w > b.minKg) && (b.maxKg === null || w <= b.maxKg),
    );
    return band
      ? `Child ${w.toFixed(1)} kg: ${band.text} (CDC Table 4.10.3).`
      : `Child ${w.toFixed(1)} kg: no CDC weight band applies.`;
  }
  if (rule.mgPerKg) {
    const mg = Math.min(rule.mgPerKg.mgPerKg * w, rule.mgPerKg.maxMg);
    return `Child ${w.toFixed(1)} kg: ${Math.round(mg * 10) / 10} ${rule.mgPerKg.unit} (${rule.pediatricBasis}; CDC Table 4.10.3).`;
  }
  return null;
}

export function assessDrug(drug: DrugId, c: TravelCase): DrugAssessment {
  const rule = MALARIA_DRUGS[drug];
  const { excluded, caution, info } = evaluate(drug, c.patient);
  const returnDate = addDays(c.departureDate, c.tripLengthDays);
  return {
    drug,
    name: rule.name,
    status: excluded.length > 0 ? "excluded" : caution.length > 0 ? "caution" : "suitable",
    reasons: [...excluded, ...caution, ...info],
    adultDose: rule.adultDose,
    childDose: childDose(drug, c.patient),
    startDate: addDays(c.departureDate, -rule.timing.startDaysBefore),
    startText: rule.timing.startText,
    stopDate: addDays(returnDate, rule.timing.continueDaysAfter),
    stopText: rule.timing.stopText,
    notes: rule.notes,
    citations: rule.citations,
  };
}

const STATUS_RANK = { suitable: 0, caution: 1, excluded: 2 } as const;

function expand(drugs: readonly CdcListedDrug[]): DrugId[] {
  // CDC Table 4.10.2 lists hydroxychloroquine as the alternative wherever chloroquine is used.
  return drugs.flatMap((d): DrugId[] =>
    d === "chloroquine" ? ["chloroquine", "hydroxychloroquine"] : [d],
  );
}

export function buildMalaria(c: TravelCase): MalariaDestination[] {
  const out: MalariaDestination[] = [];
  for (const stop of c.stops) {
    const d = getDestination(stop.slug);
    if (!d) continue;
    const m = d.malaria;
    out.push({
      slug: d.slug,
      name: d.name,
      hasRisk: m !== null,
      transmissionAreas: m?.transmissionAreas ?? [],
      resistance: m?.resistance ?? [],
      species: m?.species ?? [],
      areas: (m?.prophylaxis ?? []).map((opt) => ({
        area: opt.area,
        noChemoprophylaxis: opt.none,
        options: expand(opt.drugs)
          .map((drug) => assessDrug(drug, c))
          .sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status]),
      })),
      cdcUpdated: m?.cdcUpdated ?? null,
      cdcUrl: d.cdcUrl,
      citations: [
        { source: "yb-by-country", section: `${d.name}: malaria` },
        { source: "cdc-destinations", section: `${d.name}: Malaria row` },
      ],
    });
  }
  return out;
}
