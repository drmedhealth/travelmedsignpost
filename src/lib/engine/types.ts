import { z } from "zod";

import type { Citation } from "@/data/sources";

/**
 * The structured case. It deliberately has no name, date of birth, MRN or address: age is
 * entered in years (or months for infants) and capped at 90.
 */

export const ActivitySchema = z.enum([
  "rural",
  "animal-contact",
  "caving",
  "healthcare-work",
  "vfr",
  "outdoor",
  "high-altitude",
  "hajj-umrah",
  "sexual-exposure",
  "street-food",
]);
export type Activity = z.infer<typeof ActivitySchema>;

export const ImmunoSchema = z.enum(["none", "moderate", "severe"]);
export type Immuno = z.infer<typeof ImmunoSchema>;

export const PsychSchema = z.enum(["none", "depression-anxiety", "psychosis"]);

export const G6pdSchema = z.enum(["unknown", "normal", "deficient"]);

export const AllergySchema = z.enum([
  "egg",
  "gelatin",
  "yeast",
  "neomycin",
  "tetracycline",
  "mefloquine-quinine",
]);
export type Allergy = z.infer<typeof AllergySchema>;

export const PriorVaccineSchema = z.enum([
  "hepA",
  "hepB",
  "typhoid",
  "yellowFever",
  "mmr",
  "polioPrimary",
  "polioAdultBooster",
  "rabiesPrep",
  "je",
  "menacwy",
  "cholera",
  "chikungunya",
  "mpox",
]);
export type PriorVaccine = z.infer<typeof PriorVaccineSchema>;

export const MedIdSchema = z.enum([
  "warfarin",
  "rifamycin",
  "metoclopramide",
  "isotretinoin",
  "antacid-iron",
  "oral-contraceptive",
  "enzyme-anticonvulsant",
  "valproate",
  "qt-drug",
  "beta-ccb",
  "ketoconazole",
  "cimetidine",
  "cyclosporine",
  "antidiabetic",
  "metformin",
  "dofetilide",
  "digoxin",
  "methotrexate",
  "tamoxifen",
  "praziquantel",
  "penicillin",
  "antibiotic",
  "indinavir",
  "quinacrine",
  "immunosuppressant",
]);
export type MedId = z.infer<typeof MedIdSchema>;

export const StopSchema = z.object({
  slug: z.string(),
  /** Optional free-text region the clinician is planning for (shown, never parsed). */
  region: z.string().max(120).default(""),
});

export const CaseSchema = z.object({
  stops: z.array(StopSchema).min(1).max(8),
  departureDate: z.iso.date(),
  tripLengthDays: z.number().int().min(1).max(730),
  activities: z.array(ActivitySchema),
  patient: z.object({
    ageYears: z.number().int().min(0).max(90),
    /** Months, used only when ageYears is 0 or 1 (infants and toddlers). */
    ageMonths: z.number().int().min(0).max(11).default(0),
    weightKg: z.number().min(1).max(250).nullable(),
    pregnant: z.boolean(),
    breastfeeding: z.boolean(),
    immuno: ImmunoSchema,
    thymusDisorder: z.boolean(),
    allergies: z.array(AllergySchema),
    priorVaccines: z.array(PriorVaccineSchema),
    g6pd: G6pdSchema,
    severeRenalImpairment: z.boolean(),
    psychiatric: PsychSchema,
    seizureHistory: z.boolean(),
    cardiacConduction: z.boolean(),
    psoriasis: z.boolean(),
    meds: z.array(MedIdSchema),
  }),
});
export type TravelCase = z.infer<typeof CaseSchema>;
export type Patient = TravelCase["patient"];

export type Tier = "required" | "recommended" | "consider" | "routine" | "not-indicated";

export interface Caution {
  level: "contraindicated" | "precaution";
  text: string;
  citation: Citation;
}

export interface ScheduleOption {
  label: string;
  /** Dose timing in plain words, e.g. "Days 0 and 7". */
  doses: string;
  /** ISO date by which the first dose should be given to finish in time, or null if no fixed lead time. */
  startBy: string | null;
  /** True when startBy is already in the past relative to the plan date. */
  late: boolean;
  timingNote: string;
  citation: Citation;
}

export interface VaccineItem {
  id: string;
  name: string;
  tier: Tier;
  /** Why this tier, in plain words, one line per reason (with the destination named). */
  reasons: string[];
  destinations: string[];
  schedules: ScheduleOption[];
  cautions: Caution[];
  /** Extra clinician notes (entry rule text, area notes). */
  notes: string[];
  alreadyHad: boolean;
  live: boolean;
  citations: Citation[];
}

export type DrugId =
  | "atovaquone-proguanil"
  | "chloroquine"
  | "hydroxychloroquine"
  | "doxycycline"
  | "mefloquine"
  | "primaquine"
  | "tafenoquine";

export interface DrugAssessment {
  drug: DrugId;
  name: string;
  status: "suitable" | "caution" | "excluded";
  reasons: { text: string; citation: Citation }[];
  adultDose: string;
  childDose: string | null;
  startDate: string;
  startText: string;
  stopDate: string;
  stopText: string;
  notes: string[];
  citations: Citation[];
}

export interface MalariaArea {
  area: string | null;
  noChemoprophylaxis: boolean;
  options: DrugAssessment[];
}

export interface MalariaDestination {
  slug: string;
  name: string;
  hasRisk: boolean;
  transmissionAreas: string[];
  resistance: string[];
  species: string[];
  areas: MalariaArea[];
  cdcUpdated: string | null;
  cdcUrl: string;
  citations: Citation[];
}

export interface Interaction {
  id: string;
  /** What in the plan is involved, e.g. "Atovaquone-proguanil". */
  planItem: string;
  /** The patient's medication or another plan item. */
  other: string;
  severity: "avoid" | "caution" | "timing";
  summary: string;
  action: string;
  citation: Citation;
}

export interface AdviceSection {
  id: string;
  title: string;
  traveler: string[];
  clinician: string[];
  citations: Citation[];
}

export interface Plan {
  generatedOn: string;
  departureDate: string;
  returnDate: string;
  destinations: { slug: string; name: string; region: string; cdcUrl: string }[];
  vaccines: VaccineItem[];
  malaria: MalariaDestination[];
  interactions: Interaction[];
  advice: AdviceSection[];
  alerts: string[];
  dataVerifiedOn: string;
}
