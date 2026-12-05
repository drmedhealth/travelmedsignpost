import type { CautionCondition } from "@/data/vaccines";

import type { Patient } from "./types";

/** Total age in months. Months only count for children under 2, matching the form. */
export function ageInMonths(patient: Pick<Patient, "ageYears" | "ageMonths">): number {
  return patient.ageYears * 12 + (patient.ageYears < 2 ? patient.ageMonths : 0);
}

/**
 * Immunosuppressive therapy picked in the medication list counts as severe immunocompromise
 * for live-vaccine rules (CDC Yellow Book Box 4.21.1 lists it as a YF contraindication).
 */
export function immunoLevel(patient: Patient): "none" | "moderate" | "severe" {
  if (patient.immuno === "severe" || patient.meds.includes("immunosuppressant")) return "severe";
  return patient.immuno;
}

export function matchesCondition(patient: Patient, when: CautionCondition): boolean {
  const months = ageInMonths(patient);
  const immuno = immunoLevel(patient);
  switch (when) {
    case "pregnant":
      return patient.pregnant;
    case "breastfeeding":
      return patient.breastfeeding;
    case "immuno-severe":
      return immuno === "severe";
    case "immuno-moderate":
      return immuno === "moderate";
    case "immuno-any":
      return immuno !== "none";
    case "thymus":
      return patient.thymusDisorder;
    case "allergy-egg":
      return patient.allergies.includes("egg");
    case "allergy-gelatin":
      return patient.allergies.includes("gelatin");
    case "allergy-yeast":
      return patient.allergies.includes("yeast");
    case "allergy-neomycin":
      return patient.allergies.includes("neomycin");
    case "age-under-6-months":
      return months < 6;
    case "age-6-to-8-months":
      return months >= 6 && months < 9;
    case "age-60-plus":
      return patient.ageYears >= 60;
  }
}
