import type { Citation } from "./sources";

/**
 * Travel vaccine facts used by the engine: products, schedules and contraindications or
 * precautions, each with the exact CDC section it came from. Summaries are written for this
 * app; numbers (ages, intervals, lead times) are copied from the cited table.
 */

export type VaccineId =
  | "yellowFever"
  | "hepA"
  | "hepB"
  | "typhoid"
  | "cholera"
  | "je"
  | "rabies"
  | "menacwy"
  | "polio"
  | "mmr"
  | "chikungunya"
  | "mpox"
  | "tbe"
  | "routine";

/** Patient conditions a caution can depend on. Evaluated in `lib/engine/vaccines.ts`. */
export type CautionCondition =
  | "pregnant"
  | "breastfeeding"
  | "immuno-severe"
  | "immuno-any"
  | "immuno-moderate"
  | "thymus"
  | "allergy-egg"
  | "allergy-gelatin"
  | "allergy-yeast"
  | "allergy-neomycin"
  | "age-under-6-months"
  | "age-6-to-8-months"
  | "age-60-plus";

export interface CautionRule {
  id: string;
  when: CautionCondition;
  level: "contraindicated" | "precaution";
  text: string;
  citation: Citation;
}

export interface ScheduleRule {
  id: string;
  label: string;
  doses: string;
  /** Offset of the last primary dose from the first, in days. */
  lastDoseDay: number;
  /** Days before departure the series should be finished, or null when the source gives none. */
  completeBeforeDays: number | null;
  timingNote: string;
  minAgeMonths?: number;
  maxAgeYears?: number;
  citation: Citation;
}

export interface VaccineRule {
  id: VaccineId;
  name: string;
  live: boolean;
  summary: string;
  schedules: ScheduleRule[];
  cautions: CautionRule[];
  citations: Citation[];
}

const C = (source: Citation["source"], section: string): Citation => ({ source, section });

export const VACCINES: Record<VaccineId, VaccineRule> = {
  yellowFever: {
    id: "yellowFever",
    name: "Yellow fever (YF-VAX)",
    live: true,
    summary:
      "One dose gives long-lasting protection for most travelers. The certificate (ICVP) becomes valid 10 days after the first dose and then lasts for life.",
    schedules: [
      {
        id: "yf-single",
        label: "Single dose (age 9 months and older)",
        doses: "1 dose, subcutaneous",
        lastDoseDay: 0,
        completeBeforeDays: 10,
        timingNote:
          "Give at least 10 days before arrival: the ICVP is valid from 10 days after primary vaccination.",
        minAgeMonths: 9,
        citation: C("yb-yellow-fever", "Table 4.21.3 and 'ICVP validation'"),
      },
    ],
    cautions: [
      {
        id: "yf-age-6m",
        when: "age-under-6-months",
        level: "contraindicated",
        text: "Age under 6 months is a contraindication.",
        citation: C("yb-yellow-fever", "Box 4.21.1 (contraindications)"),
      },
      {
        id: "yf-age-6-8m",
        when: "age-6-to-8-months",
        level: "precaution",
        text: "Age 6 to 8 months is a precaution.",
        citation: C("yb-yellow-fever", "Box 4.21.1 (precautions)"),
      },
      {
        id: "yf-age-60",
        when: "age-60-plus",
        level: "precaution",
        text: "Age 60 or older is a precaution (higher risk of serious adverse events).",
        citation: C("yb-yellow-fever", "Box 4.21.1 (precautions)"),
      },
      {
        id: "yf-egg",
        when: "allergy-egg",
        level: "contraindicated",
        text: "Allergy to a vaccine component (eggs, egg products, chicken proteins) is a contraindication.",
        citation: C("yb-yellow-fever", "Box 4.21.1 and 'Hypersensitivity'"),
      },
      {
        id: "yf-gelatin",
        when: "allergy-gelatin",
        level: "contraindicated",
        text: "Allergy to a vaccine component (gelatin) is a contraindication.",
        citation: C("yb-yellow-fever", "Box 4.21.1 and 'Hypersensitivity'"),
      },
      {
        id: "yf-immuno-severe",
        when: "immuno-severe",
        level: "contraindicated",
        text: "Symptomatic HIV or CD4 <200/mm³, primary immunodeficiency, immunosuppressive or immunomodulatory therapy, malignancy or transplant are contraindications.",
        citation: C("yb-yellow-fever", "Box 4.21.1 (contraindications)"),
      },
      {
        id: "yf-thymus",
        when: "thymus",
        level: "contraindicated",
        text: "A thymus disorder associated with abnormal immune cell function is a contraindication.",
        citation: C("yb-yellow-fever", "Box 4.21.1 (contraindications)"),
      },
      {
        id: "yf-immuno-moderate",
        when: "immuno-moderate",
        level: "precaution",
        text: "Asymptomatic HIV with CD4 200 to 499/mm³ is a precaution.",
        citation: C("yb-yellow-fever", "Box 4.21.1 (precautions)"),
      },
      {
        id: "yf-pregnant",
        when: "pregnant",
        level: "precaution",
        text: "Pregnancy is a precaution. If vaccinated while pregnant, one more dose is recommended before the next period of risk.",
        citation: C("yb-yellow-fever", "Box 4.21.1 and 'Booster doses'"),
      },
      {
        id: "yf-breastfeeding",
        when: "breastfeeding",
        level: "precaution",
        text: "Breastfeeding is a precaution.",
        citation: C("yb-yellow-fever", "Box 4.21.1 (precautions)"),
      },
    ],
    citations: [C("yb-yellow-fever", "Box 4.21.1; Table 4.21.3; 'Medical waivers (exemptions)'")],
  },
  hepA: {
    id: "hepA",
    name: "Hepatitis A",
    live: false,
    summary:
      "Inactivated vaccine. Give the first dose as soon as travel is considered; the second dose completes the 2-dose series later on the routine schedule.",
    schedules: [
      {
        id: "hepa-single",
        label: "Havrix or Vaqta (age 1 year and older)",
        doses: "Dose 1 now; dose 2 at 6 to 12 months (Havrix) or 6 to 18 months (Vaqta)",
        lastDoseDay: 0,
        completeBeforeDays: null,
        timingNote: "First dose as soon as travel is considered; finish the series after travel.",
        minAgeMonths: 12,
        citation: C("yb-hepatitis-a", "Table 4.5.1 and 'Administration'"),
      },
      {
        id: "hepa-infant",
        label: "Infants 6 to 11 months",
        doses: "1 dose before travel (does not count toward the routine 2-dose series)",
        lastDoseDay: 0,
        completeBeforeDays: null,
        timingNote: "Restart the 2-dose series at 12 months.",
        minAgeMonths: 6,
        maxAgeYears: 0,
        citation: C("yb-hepatitis-a", "Table 4.5.1 footnote 1 and 'Administration'"),
      },
      {
        id: "hepa-twinrix-accel",
        label: "Twinrix accelerated (hepatitis A and B, age 18 and older)",
        doses: "Days 0, 7 and 21 to 30, then a dose at 12 months",
        lastDoseDay: 21,
        completeBeforeDays: 0,
        timingNote: "Start by this date to give the first three doses before departure.",
        minAgeMonths: 216,
        citation: C("yb-hepatitis-a", "Table 4.5.1 (Twinrix accelerated schedule)"),
      },
    ],
    cautions: [
      {
        id: "hepa-neomycin",
        when: "allergy-neomycin",
        level: "contraindicated",
        text: "Do not give to travelers with hypersensitivity to a vaccine component such as neomycin; immune globulin is the alternative.",
        citation: C("yb-hepatitis-a", "'Precautions and contraindications' and 'Immune globulin'"),
      },
      {
        id: "hepa-yeast",
        when: "allergy-yeast",
        level: "contraindicated",
        text: "Twinrix should not be given to people with a history of hypersensitivity to yeast.",
        citation: C("yb-hepatitis-a", "'Precautions and contraindications'"),
      },
    ],
    citations: [C("yb-hepatitis-a", "Table 4.5.1; 'Administration'; 'Immune globulin'")],
  },
  hepB: {
    id: "hepB",
    name: "Hepatitis B",
    live: false,
    summary:
      "Inactivated vaccine. Heplisav-B is a 2-dose series one month apart for adults; other adult products are 3-dose series.",
    schedules: [
      {
        id: "hepb-heplisav",
        label: "Heplisav-B (adults 18 and older)",
        doses: "2 doses, 1 month apart",
        lastDoseDay: 28,
        completeBeforeDays: 0,
        timingNote: "Start by this date to give both doses before departure.",
        minAgeMonths: 216,
        citation: C("cdc-hepb-admin", "Adult schedules: Heplisav-B"),
      },
      {
        id: "hepb-3dose",
        label: "Engerix-B or Recombivax HB",
        doses: "3-dose series (intervals per package insert)",
        lastDoseDay: 0,
        completeBeforeDays: null,
        timingNote: "Start as early as possible; the series may not finish before travel.",
        citation: C("cdc-hepb-admin", "Adult schedules: Engerix-B, Recombivax HB"),
      },
    ],
    cautions: [
      {
        id: "hepb-yeast",
        when: "allergy-yeast",
        level: "precaution",
        text: "Ask about prior allergic reactions to yeast: hepatitis B vaccines contain yeast protein.",
        citation: C("cdc-hepb-admin", "Precautions"),
      },
    ],
    citations: [C("cdc-hepb-admin", "Adult schedules; precautions; pregnancy")],
  },
  typhoid: {
    id: "typhoid",
    name: "Typhoid",
    live: false,
    summary:
      "Two products: injectable Vi polysaccharide (age 2+) or oral live Ty21a capsules (age 6+). Neither is 100% effective, so food and water precautions still matter.",
    schedules: [
      {
        id: "typhoid-vi",
        label: "Vi polysaccharide (Typhim Vi), injectable, age 2 and older",
        doses: "1 dose IM; booster every 2 years if risk continues",
        lastDoseDay: 0,
        completeBeforeDays: 14,
        timingNote: "Give at least 2 weeks before travel.",
        minAgeMonths: 24,
        citation: C("yb-typhoid", "Table 4.20.1"),
      },
      {
        id: "typhoid-ty21a",
        label: "Ty21a (Vivotif), oral live, age 6 and older",
        doses: "4 capsules, one every other day (days 0, 2, 4, 6); booster series every 5 years",
        lastDoseDay: 6,
        completeBeforeDays: 7,
        timingNote:
          "Finish at least 1 week before possible exposure. Keep refrigerated; take with cool liquid about 1 hour before a meal.",
        minAgeMonths: 72,
        citation: C("yb-typhoid", "Table 4.20.1 and 'Administration'"),
      },
    ],
    cautions: [
      {
        id: "typhoid-ty21a-pregnant",
        when: "pregnant",
        level: "contraindicated",
        text: "Oral live Ty21a should not be given in pregnancy. There are no safety data for Vi in pregnancy; consider it only when the benefit outweighs the risk.",
        citation: C("yb-typhoid", "'Precautions and contraindications'"),
      },
      {
        id: "typhoid-ty21a-immuno",
        when: "immuno-any",
        level: "contraindicated",
        text: "Oral live Ty21a should not be given to immunocompromised travelers (including HIV); the injectable Vi vaccine is the safer choice.",
        citation: C("yb-typhoid", "'Precautions and contraindications'"),
      },
    ],
    citations: [C("yb-typhoid", "Table 4.20.1; 'Precautions and contraindications'")],
  },
  cholera: {
    id: "cholera",
    name: "Cholera (Vaxchora, oral live)",
    live: true,
    summary:
      "Single oral dose for travelers aged 2 to 64 going to areas of active cholera transmission. Cholera is rare in travelers.",
    schedules: [
      {
        id: "cholera-vaxchora",
        label: "Vaxchora (ages 2 to 64)",
        doses: "1 oral dose",
        lastDoseDay: 0,
        completeBeforeDays: 10,
        timingNote: "Give at least 10 days before possible exposure.",
        minAgeMonths: 24,
        maxAgeYears: 64,
        citation: C("yb-cholera", "'Vaccine' and 'Administration'"),
      },
    ],
    cautions: [
      {
        id: "cholera-pregnant",
        when: "pregnant",
        level: "precaution",
        text: "Safety and effectiveness are not established in pregnancy.",
        citation: C("yb-cholera", "'Precautions and contraindications'"),
      },
      {
        id: "cholera-breastfeeding",
        when: "breastfeeding",
        level: "precaution",
        text: "Safety and effectiveness are not established during lactation.",
        citation: C("yb-cholera", "'Precautions and contraindications'"),
      },
      {
        id: "cholera-immuno",
        when: "immuno-any",
        level: "precaution",
        text: "Safety and effectiveness are not established in immunocompromised people.",
        citation: C("yb-cholera", "'Precautions and contraindications'"),
      },
    ],
    citations: [C("yb-cholera", "'Vaccine'; 'Precautions and contraindications'")],
  },
  je: {
    id: "je",
    name: "Japanese encephalitis (Ixiaro)",
    live: false,
    summary:
      "Inactivated 2-dose series. Recommended for stays of a month or more in endemic areas, moving there, or frequent travel; considered for shorter trips with higher-risk activities.",
    schedules: [
      {
        id: "je-standard",
        label: "Standard (2 months to 17 years, and over 65)",
        doses: "2 doses on days 0 and 28",
        lastDoseDay: 28,
        completeBeforeDays: 7,
        timingNote: "Finish the 2-dose series at least 1 week before travel.",
        minAgeMonths: 2,
        citation: C("yb-je", "Table 4.7.2 and 'Administration'"),
      },
      {
        id: "je-adult",
        label: "Adults 18 to 65",
        doses: "2 doses, the second 7 to 28 days after the first",
        lastDoseDay: 7,
        completeBeforeDays: 7,
        timingNote: "Using the 7-day interval; finish at least 1 week before travel.",
        minAgeMonths: 216,
        maxAgeYears: 65,
        citation: C("yb-je", "Table 4.7.2 and 'Administration'"),
      },
    ],
    cautions: [
      {
        id: "je-pregnant",
        when: "pregnant",
        level: "precaution",
        text: "Pregnancy is a precaution: usually defer, unless the risk of JE outweighs the theoretical vaccine risk.",
        citation: C("yb-je", "'Precautions and contraindications'"),
      },
    ],
    citations: [C("yb-je", "Table 4.7.2; 'Indications for travelers'")],
  },
  rabies: {
    id: "rabies",
    name: "Rabies pre-exposure prophylaxis",
    live: false,
    summary:
      "Two doses on days 0 and 7. Pre-exposure vaccination simplifies care after a bite but does not remove the need for prompt post-exposure care.",
    schedules: [
      {
        id: "rabies-prep",
        label: "HDCV (Imovax) or PCECV (RabAvert)",
        doses: "2 doses IM on days 0 and 7 (deltoid; anterolateral thigh in young children)",
        lastDoseDay: 7,
        completeBeforeDays: 0,
        timingNote: "Start by this date to give both doses before departure.",
        citation: C("yb-rabies", "Table 4.15.2"),
      },
    ],
    cautions: [
      {
        id: "rabies-immuno",
        when: "immuno-any",
        level: "precaution",
        text: "Immunocompromised travelers should postpone PrEP and avoid high-risk activities if possible; if not, check antibody titers after vaccination.",
        citation: C("yb-rabies", "Table 4.15.2 footnote 1; Table 4.15.1 footnote 4"),
      },
    ],
    citations: [C("yb-rabies", "Table 4.15.1; Table 4.15.2")],
  },
  menacwy: {
    id: "menacwy",
    name: "Meningococcal ACWY (MenACWY)",
    live: false,
    summary:
      "Quadrivalent conjugate vaccine (Menveo or MenQuadfi). Boosters every 5 years while risk continues.",
    schedules: [
      {
        id: "menacwy-single",
        label: "Age 2 years and older",
        doses: "1 dose (younger children: multidose Menveo series by age)",
        lastDoseDay: 0,
        completeBeforeDays: 10,
        timingNote:
          "Give 7 to 10 days before travel; for Hajj or Umrah, at least 10 days before arrival and within 5 years (conjugate).",
        citation: C("yb-meningococcal", "Table 4.12.1 and 'Immunization for travelers'"),
      },
    ],
    cautions: [],
    citations: [C("yb-meningococcal", "'Immunization for travelers'; Table 4.12.1")],
  },
  polio: {
    id: "polio",
    name: "Polio (IPV)",
    live: false,
    summary:
      "Adults who finished a childhood series may get one lifetime IPV booster. Unvaccinated or incompletely vaccinated travelers need a series; CDC gives an accelerated schedule by time available.",
    schedules: [
      {
        id: "polio-booster",
        label: "Adult with a complete childhood series",
        doses: "1 lifetime IPV booster",
        lastDoseDay: 0,
        completeBeforeDays: 0,
        timingNote: "Before departure.",
        minAgeMonths: 216,
        citation: C("yb-polio", "'Health protection recommendations'"),
      },
      {
        id: "polio-accelerated",
        label: "Unvaccinated adult, 8 weeks or more before travel",
        doses: "3 doses, 4 weeks apart (2 doses if 4 to 8 weeks; 1 dose if under 4 weeks)",
        lastDoseDay: 56,
        completeBeforeDays: 0,
        timingNote: "Give remaining doses at standard intervals if risk continues.",
        citation: C("yb-polio", "Table 4.14.1"),
      },
    ],
    cautions: [],
    citations: [C("yb-polio", "'Health protection recommendations'; Table 4.14.1")],
  },
  mmr: {
    id: "mmr",
    name: "Measles, mumps, rubella (MMR)",
    live: true,
    summary:
      "All international travelers should be fully vaccinated, including an early dose for infants 6 to 11 months.",
    schedules: [
      {
        id: "mmr-infant",
        label: "Infants 6 to 11 months",
        doses: "1 dose (revaccinate with 2 doses from the first birthday)",
        lastDoseDay: 0,
        completeBeforeDays: 14,
        timingNote: "Ideally at least 2 weeks before travel.",
        minAgeMonths: 6,
        maxAgeYears: 0,
        citation: C("yb-measles", "Box 4.11.1"),
      },
      {
        id: "mmr-two",
        label: "Age 12 months and older without evidence of immunity",
        doses: "2 doses at least 28 days apart",
        lastDoseDay: 28,
        completeBeforeDays: 14,
        timingNote: "Ideally complete at least 2 weeks before travel.",
        minAgeMonths: 12,
        citation: C("yb-measles", "Box 4.11.1 and 'Vaccination'"),
      },
    ],
    cautions: [
      {
        id: "mmr-pregnant",
        when: "pregnant",
        level: "contraindicated",
        text: "Do not give MMR in pregnancy; avoid pregnancy for 28 days after a live-virus vaccine.",
        citation: C("yb-measles", "'Contraindications'"),
      },
      {
        id: "mmr-immuno",
        when: "immuno-severe",
        level: "contraindicated",
        text: "Severely immunosuppressed people should not receive MMR.",
        citation: C("yb-measles", "'Contraindications'"),
      },
      {
        id: "mmr-neomycin",
        when: "allergy-neomycin",
        level: "contraindicated",
        text: "Do not give after a severe allergic reaction to neomycin or another vaccine component.",
        citation: C("yb-measles", "'Contraindications'"),
      },
    ],
    citations: [C("yb-measles", "Box 4.11.1; 'Contraindications'")],
  },
  chikungunya: {
    id: "chikungunya",
    name: "Chikungunya (Vimkunya, non-live)",
    live: false,
    summary: "Single-dose virus-like particle vaccine for people 12 and older.",
    schedules: [
      {
        id: "chik-vimkunya",
        label: "Vimkunya (age 12 and older)",
        doses: "1 dose",
        lastDoseDay: 0,
        completeBeforeDays: null,
        timingNote: "Before the trip (CDC gives no fixed lead time).",
        minAgeMonths: 144,
        citation: C("cdc-chikungunya-vaccines", "Vaccine overview"),
      },
    ],
    cautions: [
      {
        id: "chik-pregnant",
        when: "pregnant",
        level: "precaution",
        text: "Weigh the vaccine's risks and benefits against the risk of chikungunya illness in pregnancy.",
        citation: C("cdc-chikungunya-vaccines", "Who should talk with a provider"),
      },
      {
        id: "chik-immuno",
        when: "immuno-any",
        level: "precaution",
        text: "People with weakened immune systems may get less protection.",
        citation: C("cdc-chikungunya-vaccines", "Who should talk with a provider"),
      },
    ],
    citations: [C("cdc-chikungunya-vaccines", "Who should get vaccinated")],
  },
  mpox: {
    id: "mpox",
    name: "Mpox (JYNNEOS)",
    live: false,
    summary:
      "Two doses 4 weeks apart for adults who anticipate sexual or intimate contact with new or commercial partners during travel.",
    schedules: [
      {
        id: "mpox-two",
        label: "Adults",
        doses: "2 doses, 4 weeks apart",
        lastDoseDay: 28,
        completeBeforeDays: 14,
        timingNote:
          "First dose at least 6 weeks before travel if possible; protection builds about 2 weeks after dose 2.",
        minAgeMonths: 216,
        citation: C("cdc-destinations", "Destination page: Monkeypox row"),
      },
    ],
    cautions: [],
    citations: [C("cdc-destinations", "Destination page: Monkeypox row")],
  },
  tbe: {
    id: "tbe",
    name: "Tick-borne encephalitis",
    live: false,
    summary:
      "Recommended for extensive tick exposure in endemic areas; may be considered for outdoor activities where ticks are likely.",
    schedules: [],
    cautions: [],
    citations: [C("cdc-destinations", "Destination page: Tick-borne Encephalitis row")],
  },
  routine: {
    id: "routine",
    name: "Routine vaccines (Tdap/Td, influenza, COVID-19, varicella, shingles)",
    live: false,
    summary: "Make sure routine vaccines are up to date before every trip.",
    schedules: [],
    cautions: [],
    citations: [C("cdc-destinations", "Destination page: Routine vaccines row")],
  },
};
