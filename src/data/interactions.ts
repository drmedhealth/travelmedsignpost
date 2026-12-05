import type { DrugId, MedId } from "@/lib/engine/types";

import type { Citation } from "./sources";

/**
 * Curated, label-based interaction table. Only pairs stated in an FDA label (DailyMed) or the
 * CDC Yellow Book are included; anything we could not verify there is left out. Summaries are
 * written for this app.
 */

export interface MedOption {
  id: MedId;
  label: string;
  /** Example agents shown under the label to make the pick list unambiguous. */
  examples?: string;
}

export const MEDICATIONS: readonly MedOption[] = [
  { id: "warfarin", label: "Warfarin or other coumarin anticoagulant" },
  { id: "rifamycin", label: "Rifampin or rifabutin" },
  { id: "metoclopramide", label: "Metoclopramide" },
  { id: "isotretinoin", label: "Isotretinoin" },
  {
    id: "antacid-iron",
    label: "Antacids, bismuth subsalicylate or iron",
    examples: "aluminum, calcium or magnesium antacids; kaolin; iron supplements",
  },
  { id: "oral-contraceptive", label: "Oral contraceptive" },
  {
    id: "enzyme-anticonvulsant",
    label: "Carbamazepine, phenytoin or a barbiturate",
    examples: "phenobarbital",
  },
  { id: "valproate", label: "Valproic acid / valproate" },
  {
    id: "qt-drug",
    label: "QT-prolonging or antiarrhythmic drug",
    examples: "amiodarone, moxifloxacin, tricyclic antidepressants, phenothiazines",
  },
  { id: "beta-ccb", label: "Beta-blocker or calcium-channel blocker" },
  { id: "ketoconazole", label: "Ketoconazole" },
  { id: "cimetidine", label: "Cimetidine" },
  { id: "cyclosporine", label: "Cyclosporine" },
  { id: "antidiabetic", label: "Insulin or another diabetes medicine (not metformin)" },
  { id: "metformin", label: "Metformin" },
  { id: "dofetilide", label: "Dofetilide" },
  { id: "digoxin", label: "Digoxin" },
  { id: "methotrexate", label: "Methotrexate" },
  { id: "tamoxifen", label: "Tamoxifen" },
  { id: "praziquantel", label: "Praziquantel" },
  { id: "penicillin", label: "Penicillin or ampicillin" },
  {
    id: "antibiotic",
    label: "Any other systemic antibiotic (current or in the last 2 weeks)",
  },
  { id: "indinavir", label: "Indinavir" },
  { id: "quinacrine", label: "Quinacrine" },
  {
    id: "immunosuppressant",
    label: "Immunosuppressive or immunomodulatory therapy",
    examples: "high-dose corticosteroids, biologics, chemotherapy, transplant drugs",
  },
];

/** Plan items an interaction can involve: a malaria drug or one of the oral live vaccines. */
export type PlanItemId = DrugId | "typhoid-oral" | "cholera-oral" | "rabies";

export interface MedInteractionRule {
  id: string;
  planItem: PlanItemId;
  meds: readonly MedId[];
  severity: "avoid" | "caution" | "timing";
  summary: string;
  action: string;
  citation: Citation;
}

export interface PlanInteractionRule {
  id: string;
  a: PlanItemId;
  b: PlanItemId;
  severity: "avoid" | "caution" | "timing";
  summary: string;
  action: string;
  citation: Citation;
}

const MAL: Citation["source"] = "label-malarone";

export const MED_INTERACTIONS: readonly MedInteractionRule[] = [
  {
    id: "ap-warfarin",
    planItem: "atovaquone-proguanil",
    meds: ["warfarin"],
    severity: "caution",
    summary: "Proguanil may increase the anticoagulant effect of warfarin and other coumarins.",
    action: "Monitor INR closely when starting and when stopping atovaquone-proguanil.",
    citation: { source: MAL, section: "7.2 Anticoagulants" },
  },
  {
    id: "ap-rifamycin",
    planItem: "atovaquone-proguanil",
    meds: ["rifamycin"],
    severity: "avoid",
    summary: "Rifampin and rifabutin lower atovaquone concentrations.",
    action: "The label does not recommend using them together; choose another option.",
    citation: { source: MAL, section: "7.1 Rifampin/Rifabutin" },
  },
  {
    id: "ap-metoclopramide",
    planItem: "atovaquone-proguanil",
    meds: ["metoclopramide"],
    severity: "caution",
    summary: "Metoclopramide may reduce atovaquone bioavailability.",
    action: "Use metoclopramide only if other antiemetics are not available.",
    citation: { source: MAL, section: "7.4 Metoclopramide" },
  },
  {
    id: "ap-indinavir",
    planItem: "atovaquone-proguanil",
    meds: ["indinavir"],
    severity: "caution",
    summary: "Atovaquone lowers indinavir trough concentrations.",
    action: "Use with caution.",
    citation: { source: MAL, section: "7.5 Indinavir" },
  },
  {
    id: "doxy-warfarin",
    planItem: "doxycycline",
    meds: ["warfarin"],
    severity: "caution",
    summary: "Tetracyclines can depress plasma prothrombin activity.",
    action: "Anticoagulant dose may need to be lowered; monitor INR.",
    citation: { source: "label-doxycycline", section: "7.1 Anticoagulant Drugs" },
  },
  {
    id: "doxy-isotretinoin",
    planItem: "doxycycline",
    meds: ["isotretinoin"],
    severity: "avoid",
    summary: "Both can cause intracranial hypertension (pseudotumor cerebri).",
    action: "The label says to avoid using them together; choose another option.",
    citation: { source: "label-doxycycline", section: "5.6 Intracranial Hypertension" },
  },
  {
    id: "doxy-antacid",
    planItem: "doxycycline",
    meds: ["antacid-iron"],
    severity: "timing",
    summary:
      "Antacids containing aluminum, calcium or magnesium, bismuth subsalicylate and iron impair doxycycline absorption.",
    action: "Separate doses; advise the traveler not to take them together.",
    citation: { source: "label-doxycycline", section: "7.3 Antacids and Iron Preparations" },
  },
  {
    id: "doxy-ocp",
    planItem: "doxycycline",
    meds: ["oral-contraceptive"],
    severity: "caution",
    summary: "The label states tetracyclines may make oral contraceptives less effective.",
    action: "Discuss backup contraception.",
    citation: { source: "label-doxycycline", section: "7.4 Oral Contraceptives" },
  },
  {
    id: "doxy-inducers",
    planItem: "doxycycline",
    meds: ["enzyme-anticonvulsant"],
    severity: "caution",
    summary: "Barbiturates, carbamazepine and phenytoin shorten doxycycline's half-life.",
    action: "Consider whether another option is more reliable for this patient.",
    citation: { source: "label-doxycycline", section: "7.5 Barbiturates and anti-epileptics" },
  },
  {
    id: "doxy-penicillin",
    planItem: "doxycycline",
    meds: ["penicillin"],
    severity: "caution",
    summary:
      "Bacteriostatic tetracyclines may interfere with the bactericidal action of penicillin.",
    action: "The label advises avoiding the combination.",
    citation: { source: "label-doxycycline", section: "7.2 Penicillin" },
  },
  {
    id: "mq-ketoconazole",
    planItem: "mefloquine",
    meds: ["ketoconazole"],
    severity: "avoid",
    summary: "Ketoconazole raises mefloquine levels; risk of potentially fatal QTc prolongation.",
    action: "Do not give ketoconazole with mefloquine or within 15 weeks of the last dose.",
    citation: { source: "label-mefloquine", section: "Warnings / Drug Interactions: Ketoconazole" },
  },
  {
    id: "mq-qt",
    planItem: "mefloquine",
    meds: ["qt-drug", "beta-ccb", "dofetilide"],
    severity: "caution",
    summary:
      "Drugs that alter cardiac conduction (antiarrhythmics, beta-blockers, calcium-channel blockers, antihistamines, tricyclics, phenothiazines) might add to QTc prolongation.",
    action:
      "Weigh the cardiac risk; CDC notes mefloquine can be used with beta-blockers when there is no underlying arrhythmia.",
    citation: {
      source: "label-mefloquine",
      section: "Drug Interactions: Other Drugs that Prolong the QTc Interval",
    },
  },
  {
    id: "mq-anticonvulsants",
    planItem: "mefloquine",
    meds: ["enzyme-anticonvulsant", "valproate"],
    severity: "caution",
    summary: "Mefloquine may lower anticonvulsant levels and reduce seizure control.",
    action:
      "Monitor anticonvulsant levels and adjust (seizure history already excludes mefloquine).",
    citation: { source: "label-mefloquine", section: "Drug Interactions: Anticonvulsants" },
  },
  {
    id: "mq-rifampin",
    planItem: "mefloquine",
    meds: ["rifamycin"],
    severity: "caution",
    summary: "Rifampin markedly lowers mefloquine exposure.",
    action: "Use rifampin cautiously with mefloquine.",
    citation: { source: "label-mefloquine", section: "Drug Interactions: Rifampin" },
  },
  {
    id: "cq-qt",
    planItem: "chloroquine",
    meds: ["qt-drug", "dofetilide"],
    severity: "caution",
    summary: "Higher risk of ventricular arrhythmia with other arrhythmogenic drugs.",
    action: "Weigh the risk or choose another option.",
    citation: {
      source: "label-chloroquine",
      section: "Precautions: Drug Interactions (arrhythmogenic drugs)",
    },
  },
  {
    id: "cq-antacid",
    planItem: "chloroquine",
    meds: ["antacid-iron"],
    severity: "timing",
    summary: "Antacids and kaolin reduce chloroquine absorption.",
    action: "Separate by at least 4 hours.",
    citation: {
      source: "label-chloroquine",
      section: "Precautions: Drug Interactions (antacids and kaolin)",
    },
  },
  {
    id: "cq-cimetidine",
    planItem: "chloroquine",
    meds: ["cimetidine"],
    severity: "avoid",
    summary: "Cimetidine inhibits chloroquine metabolism and raises its level.",
    action: "The label says to avoid cimetidine.",
    citation: {
      source: "label-chloroquine",
      section: "Precautions: Drug Interactions (cimetidine)",
    },
  },
  {
    id: "cq-antidiabetic",
    planItem: "chloroquine",
    meds: ["antidiabetic", "metformin"],
    severity: "caution",
    summary: "Chloroquine may enhance glucose-lowering treatment.",
    action:
      "A lower dose of insulin or other diabetes medicine may be needed; advise glucose checks.",
    citation: {
      source: "label-chloroquine",
      section: "Precautions: Drug Interactions (insulin and other antidiabetic drugs)",
    },
  },
  {
    id: "cq-cyclosporine",
    planItem: "chloroquine",
    meds: ["cyclosporine"],
    severity: "caution",
    summary: "Sudden rises in cyclosporine levels have been reported.",
    action: "Monitor cyclosporine levels closely.",
    citation: {
      source: "label-chloroquine",
      section: "Precautions: Drug Interactions (cyclosporine)",
    },
  },
  {
    id: "cq-tamoxifen",
    planItem: "chloroquine",
    meds: ["tamoxifen"],
    severity: "avoid",
    summary: "Both carry a risk of retinal toxicity.",
    action: "The label does not recommend the combination.",
    citation: {
      source: "label-chloroquine",
      section: "Precautions: Drug Interactions (tamoxifen)",
    },
  },
  {
    id: "cq-praziquantel",
    planItem: "chloroquine",
    meds: ["praziquantel"],
    severity: "caution",
    summary: "Chloroquine may reduce praziquantel bioavailability.",
    action: "Be aware if praziquantel is planned.",
    citation: {
      source: "label-chloroquine",
      section: "Precautions: Drug Interactions (praziquantel)",
    },
  },
  {
    id: "cq-ampicillin",
    planItem: "chloroquine",
    meds: ["penicillin"],
    severity: "timing",
    summary: "Chloroquine reduces ampicillin bioavailability.",
    action: "Separate ampicillin and chloroquine by at least 2 hours.",
    citation: {
      source: "label-chloroquine",
      section: "Precautions: Drug Interactions (ampicillin)",
    },
  },
  {
    id: "hcq-qt",
    planItem: "hydroxychloroquine",
    meds: ["qt-drug", "dofetilide"],
    severity: "avoid",
    summary: "Hydroxychloroquine prolongs the QT interval.",
    action: "The label does not recommend it with other QT-prolonging or arrhythmogenic drugs.",
    citation: { source: "label-plaquenil", section: "7.1 Drugs Prolonging QT Interval" },
  },
  {
    id: "hcq-antidiabetic",
    planItem: "hydroxychloroquine",
    meds: ["antidiabetic", "metformin"],
    severity: "caution",
    summary: "May enhance insulin and other diabetes medicines (hypoglycemia risk).",
    action: "A lower diabetes-medicine dose may be needed.",
    citation: { source: "label-plaquenil", section: "7.2 Insulin or Other Antidiabetic Drugs" },
  },
  {
    id: "hcq-anticonvulsants",
    planItem: "hydroxychloroquine",
    meds: ["enzyme-anticonvulsant", "valproate"],
    severity: "caution",
    summary:
      "Antiepileptic activity might be impaired; hydroxychloroquine can lower the seizure threshold.",
    action: "Weigh seizure control.",
    citation: { source: "label-plaquenil", section: "7.3 and 7.4" },
  },
  {
    id: "hcq-methotrexate",
    planItem: "hydroxychloroquine",
    meds: ["methotrexate"],
    severity: "caution",
    summary: "May increase methotrexate adverse reactions.",
    action: "Monitor.",
    citation: { source: "label-plaquenil", section: "7.5 Methotrexate" },
  },
  {
    id: "hcq-cyclosporine",
    planItem: "hydroxychloroquine",
    meds: ["cyclosporine"],
    severity: "caution",
    summary: "Raised cyclosporine levels have been reported.",
    action: "Monitor cyclosporine levels closely.",
    citation: { source: "label-plaquenil", section: "7.6 Cyclosporine" },
  },
  {
    id: "hcq-digoxin",
    planItem: "hydroxychloroquine",
    meds: ["digoxin"],
    severity: "caution",
    summary: "May raise serum digoxin levels.",
    action: "Monitor digoxin levels closely.",
    citation: { source: "label-plaquenil", section: "7.7 Digoxin" },
  },
  {
    id: "hcq-cimetidine",
    planItem: "hydroxychloroquine",
    meds: ["cimetidine"],
    severity: "avoid",
    summary: "Cimetidine doubles exposure to the related drug chloroquine.",
    action: "The label says to avoid cimetidine.",
    citation: { source: "label-plaquenil", section: "7.8 Cimetidine" },
  },
  {
    id: "hcq-rifampin",
    planItem: "hydroxychloroquine",
    meds: ["rifamycin"],
    severity: "avoid",
    summary: "Lack of hydroxychloroquine efficacy was reported with rifampicin.",
    action: "The label says to avoid rifampicin.",
    citation: { source: "label-plaquenil", section: "7.9 Rifampicin" },
  },
  {
    id: "hcq-antacid",
    planItem: "hydroxychloroquine",
    meds: ["antacid-iron"],
    severity: "timing",
    summary: "Antacids and kaolin may reduce absorption.",
    action: "Separate by at least 4 hours.",
    citation: { source: "label-plaquenil", section: "7.11 Antacids and kaolin" },
  },
  {
    id: "pq-quinacrine",
    planItem: "primaquine",
    meds: ["quinacrine"],
    severity: "avoid",
    summary: "Quinacrine potentiates primaquine toxicity.",
    action: "Contraindicated together, including after recent quinacrine.",
    citation: { source: "label-primaquine", section: "Contraindications" },
  },
  {
    id: "pq-qt",
    planItem: "primaquine",
    meds: ["qt-drug", "dofetilide"],
    severity: "caution",
    summary: "Potential QT prolongation.",
    action: "The label advises ECG monitoring with other QT-prolonging agents.",
    citation: {
      source: "label-primaquine",
      section: "Precautions: Potential Prolongation of QT Interval",
    },
  },
  {
    id: "tq-oct2",
    planItem: "tafenoquine",
    meds: ["metformin", "dofetilide"],
    severity: "avoid",
    summary:
      "Tafenoquine may raise levels of OCT2 and MATE substrates such as dofetilide and metformin.",
    action:
      "Avoid the combination; if unavoidable, monitor for toxicity and consider dose reduction.",
    citation: { source: "label-arakoda", section: "7.1 OCT2 and MATE Substrates" },
  },
  {
    id: "ty21a-antibiotics",
    planItem: "typhoid-oral",
    meds: ["antibiotic", "penicillin"],
    severity: "timing",
    summary: "Antibiotics can inactivate the live oral typhoid vaccine strain.",
    action:
      "Start Ty21a more than 72 hours after the last antibiotic dose, and avoid antibiotics for 72 hours after the last capsule; or use the injectable Vi vaccine.",
    citation: { source: "yb-typhoid", section: "'Administration' (Ty21a interactions)" },
  },
  {
    id: "cholera-antibiotics",
    planItem: "cholera-oral",
    meds: ["antibiotic", "penicillin"],
    severity: "timing",
    summary: "Antibiotics may be active against the live oral cholera vaccine strain.",
    action: "Do not give Vaxchora within 14 days after oral or parenteral antibiotics.",
    citation: { source: "label-vaxchora", section: "7 Drug Interactions: Antibiotics" },
  },
];

export const PLAN_INTERACTIONS: readonly PlanInteractionRule[] = [
  {
    id: "ty21a-ap",
    a: "typhoid-oral",
    b: "atovaquone-proguanil",
    severity: "timing",
    summary: "Proguanil lowered the immune response to oral Ty21a when taken together.",
    action:
      "Start atovaquone-proguanil only 10 or more days after the last Ty21a capsule, or use injectable Vi.",
    citation: { source: "label-vivotif", section: "Precautions: Drug Interactions" },
  },
  {
    id: "ty21a-doxy",
    a: "typhoid-oral",
    b: "doxycycline",
    severity: "timing",
    summary: "Doxycycline is an antibiotic and can inactivate oral Ty21a.",
    action:
      "Give Ty21a at least 24 hours before a doxycycline dose (CDC); antibiotics should not be given within 72 hours after the last capsule.",
    citation: { source: "yb-malaria", section: "Doxycycline and oral typhoid vaccine" },
  },
  {
    id: "ty21a-mefloquine",
    a: "typhoid-oral",
    b: "mefloquine",
    severity: "timing",
    summary:
      "The mefloquine label advises finishing live oral typhoid vaccination at least 3 days before the first mefloquine dose; the Vivotif label and CDC say mefloquine can be given together with Ty21a.",
    action: "If convenient, finish Ty21a 3 days before starting mefloquine.",
    citation: { source: "label-mefloquine", section: "Drug Interactions: Vaccines" },
  },
  {
    id: "cholera-cq",
    a: "cholera-oral",
    b: "chloroquine",
    severity: "timing",
    summary: "Chloroquine may reduce the immune response to Vaxchora.",
    action: "Give Vaxchora at least 10 days before starting chloroquine.",
    citation: { source: "label-vaxchora", section: "7 Drug Interactions: Chloroquine" },
  },
  {
    id: "cq-rabies-id",
    a: "chloroquine",
    b: "rabies",
    severity: "caution",
    summary:
      "Chloroquine at prophylaxis doses can reduce the antibody response to primary intradermal rabies vaccination.",
    action: "Use the intramuscular rabies schedule (the US schedule) when chloroquine is planned.",
    citation: {
      source: "label-chloroquine",
      section: "Precautions: Drug Interactions (rabies vaccine)",
    },
  },
];
