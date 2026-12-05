import type { DrugId } from "@/lib/engine/types";

import type { Citation } from "./sources";

/**
 * Malaria chemoprophylaxis facts from the CDC Yellow Book Malaria chapter (Tables 4.10.2 and
 * 4.10.3, the pregnancy and breastfeeding sections) and the FDA labels. Timing numbers are the
 * CDC table values. Pediatric bands are only shown alongside the table citation; the
 * prescriber confirms the dose.
 */

export interface DrugTiming {
  /** Days before departure to start (the earliest of CDC's range). */
  startDaysBefore: number;
  startText: string;
  /** Days after leaving the risk area to keep taking it. */
  continueDaysAfter: number;
  stopText: string;
}

export interface PediatricBand {
  /** Inclusive lower bound and exclusive-or-inclusive upper bound in kg, as in Table 4.10.3. */
  minKg: number;
  maxKg: number | null;
  text: string;
}

export interface MalariaDrugRule {
  id: DrugId;
  name: string;
  adultDose: string;
  pediatricBasis: string;
  /** Weight bands when CDC gives fixed fractions; otherwise mg/kg with a cap. */
  pediatricBands?: PediatricBand[];
  mgPerKg?: { mgPerKg: number; maxMg: number; unit: string };
  timing: DrugTiming;
  notes: string[];
  citations: Citation[];
}

const T3: Citation = { source: "yb-malaria", section: "Table 4.10.3 (dosing information)" };
const T2: Citation = { source: "yb-malaria", section: "Table 4.10.2 (prescribing considerations)" };

export const MALARIA_DRUGS: Record<DrugId, MalariaDrugRule> = {
  "atovaquone-proguanil": {
    id: "atovaquone-proguanil",
    name: "Atovaquone-proguanil",
    adultDose: "1 adult tablet (250 mg atovaquone / 100 mg proguanil) by mouth once daily",
    pediatricBasis: "Daily, by weight, pediatric tablets (62.5 mg / 25 mg)",
    pediatricBands: [
      { minKg: 5, maxKg: 8, text: "½ pediatric tablet daily" },
      { minKg: 8, maxKg: 10, text: "¾ pediatric tablet daily" },
      { minKg: 10, maxKg: 20, text: "1 pediatric tablet daily" },
      { minKg: 20, maxKg: 30, text: "2 pediatric tablets daily" },
      { minKg: 30, maxKg: 40, text: "3 pediatric tablets daily" },
      { minKg: 40, maxKg: null, text: "1 adult tablet daily" },
    ],
    timing: {
      startDaysBefore: 2,
      startText: "Start 1 to 2 days before arriving in the risk area",
      continueDaysAfter: 7,
      stopText:
        "Take daily during travel (same time each day, with food or a milky drink) and for 7 days after leaving",
    },
    notes: ["Dosing for children under 11 kg is off-label in the US (CDC note)."],
    citations: [T2, T3],
  },
  chloroquine: {
    id: "chloroquine",
    name: "Chloroquine",
    adultDose: "300 mg base (500 mg salt) by mouth once weekly",
    pediatricBasis: "5 mg/kg base (8.3 mg/kg salt) weekly, up to the adult dose",
    mgPerKg: { mgPerKg: 5, maxMg: 300, unit: "mg base weekly" },
    timing: {
      startDaysBefore: 14,
      startText: "Start 1 to 2 weeks before arriving in the risk area",
      continueDaysAfter: 28,
      stopText: "Take weekly on the same day during travel and for 4 weeks after leaving",
    },
    notes: ["Use only where malaria is chloroquine-sensitive (CDC lists it only there)."],
    citations: [T2, T3],
  },
  hydroxychloroquine: {
    id: "hydroxychloroquine",
    name: "Hydroxychloroquine",
    adultDose: "310 mg base (400 mg salt) by mouth once weekly",
    pediatricBasis: "5 mg/kg base (6.5 mg/kg salt) weekly, up to the adult dose",
    mgPerKg: { mgPerKg: 5, maxMg: 310, unit: "mg base weekly" },
    timing: {
      startDaysBefore: 14,
      startText: "Start 1 to 2 weeks before arriving in the risk area",
      continueDaysAfter: 28,
      stopText: "Take weekly on the same day during travel and for 4 weeks after leaving",
    },
    notes: ["CDC alternative to chloroquine, only in chloroquine-sensitive areas."],
    citations: [T2, T3],
  },
  doxycycline: {
    id: "doxycycline",
    name: "Doxycycline",
    adultDose: "100 mg by mouth once daily",
    pediatricBasis: "Age 8 and older: 2.2 mg/kg daily, up to 100 mg",
    mgPerKg: { mgPerKg: 2.2, maxMg: 100, unit: "mg daily" },
    timing: {
      startDaysBefore: 2,
      startText: "Start 1 to 2 days before arriving in the risk area",
      continueDaysAfter: 28,
      stopText: "Take daily during travel and for 4 weeks after leaving",
    },
    notes: ["Take at least 1 hour before bedtime and do not lie down for 30 minutes after a dose."],
    citations: [T2, T3],
  },
  mefloquine: {
    id: "mefloquine",
    name: "Mefloquine",
    adultDose: "228 mg base (250 mg salt) by mouth once weekly",
    pediatricBasis: "Weekly, by weight",
    pediatricBands: [
      { minKg: 0, maxKg: 9, text: "4.6 mg/kg base (5 mg/kg salt) weekly" },
      { minKg: 9, maxKg: 19, text: "¼ tablet weekly" },
      { minKg: 19, maxKg: 30, text: "½ tablet weekly" },
      { minKg: 30, maxKg: 45, text: "¾ tablet weekly" },
      { minKg: 45, maxKg: null, text: "1 tablet weekly" },
    ],
    timing: {
      startDaysBefore: 14,
      startText: "Start at least 2 weeks before arriving in the risk area",
      continueDaysAfter: 28,
      stopText: "Take weekly on the same day during travel and for 4 weeks after leaving",
    },
    notes: ["FDA boxed warning and Medication Guide apply (neuropsychiatric effects)."],
    citations: [T2, T3, { source: "label-mefloquine", section: "Boxed Warning" }],
  },
  primaquine: {
    id: "primaquine",
    name: "Primaquine",
    adultDose: "30 mg base (52.6 mg salt) by mouth once daily",
    pediatricBasis: "0.5 mg/kg base (0.8 mg/kg salt) daily, up to the adult dose",
    mgPerKg: { mgPerKg: 0.5, maxMg: 30, unit: "mg base daily" },
    timing: {
      startDaysBefore: 2,
      startText: "Start 1 to 2 days before arriving in the risk area",
      continueDaysAfter: 7,
      stopText: "Take daily during travel and for 7 days after leaving",
    },
    notes: [
      "A documented normal quantitative G6PD test is required before prescribing.",
      "CDC considers it a good choice where more than 90% of malaria is P. vivax.",
    ],
    citations: [T2, T3],
  },
  tafenoquine: {
    id: "tafenoquine",
    name: "Tafenoquine (Arakoda)",
    adultDose: "200 mg by mouth: daily for 3 days before travel, then weekly",
    pediatricBasis: "Not indicated for children",
    timing: {
      startDaysBefore: 3,
      startText: "Loading dose: 200 mg daily for the 3 days before travel",
      continueDaysAfter: 7,
      stopText: "200 mg weekly during travel, then one 200 mg dose in the week after leaving",
    },
    notes: ["A documented normal quantitative G6PD test is required before prescribing."],
    citations: [T2, T3, { source: "label-arakoda", section: "1 Indications and Usage" }],
  },
};
