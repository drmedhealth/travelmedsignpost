import { getDestination, type Destination } from "@/data/destinations";
import type { Citation } from "@/data/sources";
import { VACCINES, type ScheduleRule, type VaccineId } from "@/data/vaccines";

import { addDays, daysBetween, overlapsMonths } from "./dates";
import { ageInMonths, matchesCondition } from "./patient";
import type { Caution, PriorVaccine, ScheduleOption, Tier, TravelCase, VaccineItem } from "./types";

const TIER_RANK: Record<Tier, number> = {
  required: 4,
  recommended: 3,
  consider: 2,
  routine: 1,
  "not-indicated": 0,
};

interface Contribution {
  tier: Tier;
  reason: string;
  destination: string;
  notes?: string[];
  citation?: Citation;
}

const DEST_CITATION = (d: Destination, row: string): Citation => ({
  source: "cdc-destinations",
  section: `${d.name}: ${row} row`,
});

const PRIOR: Partial<Record<VaccineId, PriorVaccine>> = {
  hepA: "hepA",
  hepB: "hepB",
  typhoid: "typhoid",
  yellowFever: "yellowFever",
  mmr: "mmr",
  rabies: "rabiesPrep",
  je: "je",
  menacwy: "menacwy",
  cholera: "cholera",
  chikungunya: "chikungunya",
  mpox: "mpox",
};

const MENINGITIS_SEASON = [12, 1, 2, 3, 4, 5, 6] as const;

function has(c: TravelCase, a: TravelCase["activities"][number]): boolean {
  return c.activities.includes(a);
}

/** Yellow fever: entry requirements first (they decide "required"), then CDC's recommendation. */
function yellowFever(c: TravelCase, d: Destination, index: number): Contribution[] {
  const yf = d.yellowFever;
  if (!yf) return [];
  const out: Contribution[] = [];
  const months = ageInMonths(c.patient);
  const minAge = yf.requiredAgeMonths ?? 0;
  const maxAge = yf.requiredMaxAgeYears;
  const ageApplies = months >= minAge && (maxAge === null || c.patient.ageYears <= maxAge);
  const earlierRisk = c.stops
    .slice(0, index)
    .map((s) => getDestination(s.slug))
    .filter((x): x is Destination => Boolean(x?.yfRiskCountryWho));
  const entryNotes = [
    `${d.name} entry rule (CDC table): ${yf.entry.join(" ")}`,
    "Country entry requirements can change: confirm with the embassy or consulate before departure.",
  ];
  const entryCitation: Citation = {
    source: "yb-by-country",
    section: `${d.name}: country entry requirements`,
  };

  if (yf.requiredForAllArrivals && ageApplies) {
    out.push({
      tier: "required",
      reason: `${d.name}: proof of yellow fever vaccination is required for entry at this traveler's age.`,
      destination: d.name,
      notes: entryNotes,
      citation: entryCitation,
    });
  } else if (yf.requiredFromRiskCountries && earlierRisk.length > 0 && ageApplies) {
    out.push({
      tier: "required",
      reason: `${d.name}: required when arriving from a country with YF risk (earlier stop: ${earlierRisk
        .map((x) => x.name)
        .join(", ")}), including some long airport transits.`,
      destination: d.name,
      notes: entryNotes,
      citation: entryCitation,
    });
  } else if (yf.specificOriginRule || yf.requiredFromRiskCountries) {
    // Not triggered by this itinerary, but the clinician should see the rule.
    out.push({
      tier: "not-indicated",
      reason: `${d.name}: entry rule depends on where the traveler arrives from; not triggered by this itinerary as entered.`,
      destination: d.name,
      notes: entryNotes,
      citation: entryCitation,
    });
  }

  const recText = yf.recommendation.join(" ");
  if (yf.cdcLevel === "recommended") {
    out.push({
      tier: "recommended",
      reason: `${d.name}: CDC recommends YF vaccine for travelers 9 months and older to the areas listed: ${recText}`,
      destination: d.name,
      citation: { source: "yb-by-country", section: `${d.name}: CDC recommendations` },
    });
  } else if (yf.cdcLevel === "generally-not") {
    out.push({
      tier: "consider",
      reason: `${d.name}: CDC says generally not recommended (low-exposure areas); it may be considered for a small subset of travelers with higher exposure. ${recText}`,
      destination: d.name,
      citation: { source: "yb-by-country", section: `${d.name}: CDC recommendations; footnote b` },
    });
  }
  return out;
}

function perDestination(
  c: TravelCase,
  d: Destination,
  index: number,
): Map<VaccineId, Contribution[]> {
  const m = new Map<VaccineId, Contribution[]>();
  const add = (id: VaccineId, x: Contribution) => m.set(id, [...(m.get(id) ?? []), x]);
  const v = d.vaccines;
  const age = c.patient.ageYears;
  const longStay = c.tripLengthDays >= 30;
  const rural = has(c, "rural");
  const vfr = has(c, "vfr");

  for (const x of yellowFever(c, d, index)) add("yellowFever", x);

  if (v.hepA === "recommended") {
    add("hepA", {
      tier: "recommended",
      reason: `${d.name}: recommended for unvaccinated travelers 1 year and older (infants 6 to 11 months too).`,
      destination: d.name,
      citation: DEST_CITATION(d, "Hepatitis A"),
    });
  } else if (v.hepA === "consider-most") {
    const higher = rural || vfr || has(c, "street-food");
    add("hepA", {
      tier: higher ? "recommended" : "consider",
      reason: higher
        ? `${d.name}: recommended for higher-risk travel (smaller cities, villages, rural areas or street food).`
        : `${d.name}: consider for most travelers; recommended if visiting rural areas or eating street food.`,
      destination: d.name,
      citation: DEST_CITATION(d, "Hepatitis A"),
    });
  }

  if (v.hepB === "all-ages") {
    add("hepB", {
      tier: "recommended",
      reason: `${d.name}: recommended for unvaccinated travelers of all ages.`,
      destination: d.name,
      citation: DEST_CITATION(d, "Hepatitis B"),
    });
  } else if (v.hepB === "under-60") {
    add("hepB", {
      tier: age < 60 ? "recommended" : "consider",
      reason:
        age < 60
          ? `${d.name}: recommended for unvaccinated travelers under 60.`
          : `${d.name}: unvaccinated travelers 60 and older may be vaccinated.`,
      destination: d.name,
      citation: DEST_CITATION(d, "Hepatitis B"),
    });
  }

  if (v.typhoid === "most") {
    add("typhoid", {
      tier: "recommended",
      reason: `${d.name}: recommended for most travelers.`,
      destination: d.name,
      citation: DEST_CITATION(d, "Typhoid"),
    });
  } else if (v.typhoid === "some" || v.typhoid === "low-risk-some") {
    const factors = [
      rural ? "rural or poor-sanitation areas" : null,
      v.typhoid === "some" && longStay ? "a stay of a month or more" : null,
      v.typhoid === "some" && vfr ? "visiting friends or relatives" : null,
    ].filter(Boolean);
    add("typhoid", {
      tier: factors.length > 0 ? "consider" : "not-indicated",
      reason:
        factors.length > 0
          ? `${d.name}: consider because of ${factors.join(", ")}.`
          : `${d.name}: CDC suggests it only for poor-sanitation or rural areas${v.typhoid === "some" ? ", stays of a month or more, or VFR travel" : ""}.`,
      destination: d.name,
      citation: DEST_CITATION(d, "Typhoid"),
    });
  }

  if (v.cholera) {
    const inAge = age >= 2 && age <= 64;
    if (v.cholera.level === "consider") {
      add("cholera", {
        tier: inAge ? "consider" : "not-indicated",
        reason: inAge
          ? `${d.name}: vaccination may be considered for travel to areas of active transmission (${
              v.cholera.scope === "localized" && v.cholera.areas
                ? `localized to ${v.cholera.areas}`
                : v.cholera.scope === "presumed"
                  ? "presumed present"
                  : "widespread"
            }). Cholera is rare in travelers.`
          : `${d.name}: active cholera transmission, but Vaxchora is licensed only for ages 2 to 64.`,
        destination: d.name,
        citation: DEST_CITATION(d, "Cholera"),
      });
    }
  }

  if (v.je) {
    const tier: Tier = longStay
      ? "recommended"
      : rural || has(c, "outdoor")
        ? "consider"
        : "not-indicated";
    add("je", {
      tier,
      reason:
        tier === "recommended"
          ? `${d.name}: recommended for stays of a month or more in areas with JE.`
          : tier === "consider"
            ? `${d.name}: consider for a shorter trip with higher-risk activities (rural areas, hiking or camping).`
            : `${d.name}: not recommended for short urban-only travel.`,
      destination: d.name,
      notes: v.je.areaNote ? [`${d.name}: ${v.je.areaNote}`] : undefined,
      citation: DEST_CITATION(d, "Japanese Encephalitis"),
    });
  }

  if (v.rabies) {
    const r = v.rabies;
    const factors = [
      has(c, "animal-contact") ? "planned animal contact" : null,
      has(c, "caving") ? "caving (bat exposure)" : null,
      (rural || has(c, "outdoor")) && r.pepAccess !== "widely"
        ? "remote travel where post-exposure care may be hard to reach"
        : null,
      longStay && r.dogs === "commonly" ? "a long stay where rabid dogs are common" : null,
    ].filter(Boolean);
    const facts = [
      r.dogs === "commonly"
        ? "rabid dogs are commonly found"
        : r.dogs === "sometimes"
          ? "rabid dogs are sometimes found"
          : r.dogs === "not-commonly"
            ? "rabid dogs are not commonly found"
            : null,
      r.bats ? "rabies is present in bats" : null,
      r.wildlife ? "rabies is present in some wildlife" : null,
      r.pepAccess === "widely"
        ? "rabies vaccine is typically available throughout most of the country"
        : r.pepAccess === "larger-facilities"
          ? "rabies vaccine may only be available in larger urban facilities"
          : r.pepAccess === "not-readily"
            ? "rabies vaccine is typically not readily available"
            : null,
    ].filter(Boolean);
    add("rabies", {
      tier: factors.length > 0 ? "consider" : "not-indicated",
      reason: `${d.name}: ${facts.join("; ")}.${
        factors.length > 0 ? ` Consider PrEP because of ${factors.join(", ")}.` : ""
      }`,
      destination: d.name,
      notes:
        age < 18 && r.dogs === "commonly"
          ? ["Children are at greater risk of rabies exposure (they may not report bites)."]
          : undefined,
      citation: DEST_CITATION(d, "Rabies"),
    });
  }

  if (v.meningococcal === "belt-dry-season") {
    const inSeason = overlapsMonths(c.departureDate, c.tripLengthDays, MENINGITIS_SEASON);
    add("menacwy", {
      tier: inSeason ? "recommended" : "not-indicated",
      reason: inSeason
        ? `${d.name}: recommended (age 2 months and older) for travel to meningitis-belt areas during the dry season, roughly December to June; this trip overlaps it.`
        : `${d.name}: meningitis-belt recommendation applies December to June; this trip does not overlap.`,
      destination: d.name,
      citation: DEST_CITATION(d, "Meningococcal disease"),
    });
  } else if (v.meningococcal === "hajj-umrah-required") {
    const pilgrim = has(c, "hajj-umrah");
    add("menacwy", {
      tier: pilgrim && age >= 1 ? "required" : "not-indicated",
      reason: pilgrim
        ? `${d.name}: quadrivalent meningococcal vaccination is required for Hajj or Umrah (age 1 and older), given at least 10 days before arrival and within 5 years (conjugate).`
        : `${d.name}: required only for Hajj or Umrah pilgrims.`,
      destination: d.name,
      citation: { source: "yb-meningococcal", section: "Immunization for travelers (Hajj/Umrah)" },
    });
  }

  if (v.polio === "booster") {
    const primary = c.patient.priorVaccines.includes("polioPrimary");
    add("polio", {
      tier: primary ? "consider" : "recommended",
      reason: primary
        ? `${d.name}: poliovirus identified in the past year; adults with a complete childhood series may receive one lifetime IPV booster.`
        : `${d.name}: poliovirus identified in the past year; unvaccinated or incompletely vaccinated travelers should complete a series before travel.`,
      destination: d.name,
      notes: [
        "Long stays (more than 4 weeks) in some countries can trigger WHO departure requirements: IPV given 4 weeks to 12 months before departure, recorded on an ICVP.",
      ],
      citation: DEST_CITATION(d, "Polio"),
    });
  }

  if (v.chikungunya === "outbreak" || v.chikungunya === "extended-stay") {
    const tier: Tier =
      age < 12
        ? "not-indicated"
        : v.chikungunya === "outbreak"
          ? "recommended"
          : c.tripLengthDays >= 180
            ? "consider"
            : "not-indicated";
    add("chikungunya", {
      tier,
      reason:
        age < 12
          ? `${d.name}: chikungunya vaccine (Vimkunya) is approved for age 12 and older.`
          : v.chikungunya === "outbreak"
            ? `${d.name}: chikungunya outbreak; vaccination is recommended for travelers to an outbreak area.`
            : `${d.name}: elevated chikungunya risk; may be considered for stays of about 6 months or more.`,
      destination: d.name,
      citation: DEST_CITATION(d, "Chikungunya"),
    });
  }

  if (v.tbe === "risk-based") {
    const outdoors = has(c, "outdoor") || rural;
    add("tbe", {
      tier: outdoors ? "consider" : "not-indicated",
      reason: outdoors
        ? `${d.name}: TBE vaccine is recommended for extensive tick exposure and may be considered for outdoor activities where ticks are likely.`
        : `${d.name}: TBE vaccine only for outdoor activities with tick exposure in endemic areas.`,
      destination: d.name,
      notes: [
        "Schedule: see the CDC tick-borne encephalitis vaccine guidance (not computed here).",
      ],
      citation: DEST_CITATION(d, "Tick-borne Encephalitis"),
    });
  }

  if (has(c, "sexual-exposure") && age >= 18) {
    add("mpox", {
      tier: "recommended",
      reason: `${d.name}: mpox vaccination is recommended for adults anticipating sexual or intimate contact with new or commercial partners during travel.`,
      destination: d.name,
      citation: DEST_CITATION(d, "Monkeypox"),
    });
  }

  return m;
}

function schedulesFor(id: VaccineId, c: TravelCase, today: string): ScheduleOption[] {
  const months = ageInMonths(c.patient);
  const p = c.patient;
  return VACCINES[id].schedules
    .filter((s) => (s.minAgeMonths ?? 0) <= months)
    .filter((s) => s.maxAgeYears === undefined || p.ageYears <= s.maxAgeYears)
    .filter((s) => {
      // Drop the oral live typhoid option when it is contraindicated for this patient.
      if (s.id === "typhoid-ty21a")
        return !p.pregnant && matchesCondition(p, "immuno-any") === false;
      if (s.id === "hepa-twinrix-accel") return !p.allergies.includes("yeast");
      if (s.id === "polio-accelerated") return !p.priorVaccines.includes("polioPrimary");
      return true;
    })
    .map((s: ScheduleRule) => {
      const startBy =
        s.completeBeforeDays === null
          ? null
          : addDays(c.departureDate, -(s.completeBeforeDays + s.lastDoseDay));
      return {
        label: s.label,
        doses: s.doses,
        startBy,
        late: startBy !== null && daysBetween(today, startBy) < 0,
        timingNote: s.timingNote,
        citation: s.citation,
      };
    });
}

function cautionsFor(id: VaccineId, c: TravelCase): Caution[] {
  return VACCINES[id].cautions
    .filter((x) => matchesCondition(c.patient, x.when))
    .map((x) => ({ level: x.level, text: x.text, citation: x.citation }));
}

const ORDER: VaccineId[] = [
  "yellowFever",
  "menacwy",
  "hepA",
  "hepB",
  "typhoid",
  "polio",
  "mmr",
  "rabies",
  "je",
  "cholera",
  "chikungunya",
  "tbe",
  "mpox",
  "routine",
];

/** Builds the vaccine section of the plan. `today` is injected so tests are deterministic. */
export function buildVaccines(c: TravelCase, today: string): VaccineItem[] {
  const contributions = new Map<VaccineId, Contribution[]>();
  c.stops.forEach((stop, index) => {
    const d = getDestination(stop.slug);
    if (!d) return;
    for (const [id, list] of perDestination(c, d, index)) {
      contributions.set(id, [...(contributions.get(id) ?? []), ...list]);
    }
  });

  // Measles: CDC advises every international traveler to be fully vaccinated.
  const months = ageInMonths(c.patient);
  contributions.set("mmr", [
    {
      tier: months >= 6 ? "recommended" : "not-indicated",
      reason:
        months >= 6
          ? "All international travelers should be fully vaccinated against measles, including an early dose for infants 6 to 11 months."
          : "Infants under 6 months are not vaccinated against measles; Box 4.11.1 starts at 6 months.",
      destination: "All destinations",
      citation: { source: "yb-measles", section: "Box 4.11.1" },
    },
  ]);
  contributions.set("routine", [
    {
      tier: "routine",
      reason: "Make sure routine vaccines are up to date before every trip.",
      destination: "All destinations",
      citation: { source: "cdc-destinations", section: "Routine vaccines row" },
    },
  ]);

  const items: VaccineItem[] = [];
  for (const id of ORDER) {
    const list = contributions.get(id);
    if (!list || list.length === 0) continue;
    const rule = VACCINES[id];
    const tier = list.reduce<Tier>(
      (best, x) => (TIER_RANK[x.tier] > TIER_RANK[best] ? x.tier : best),
      "not-indicated",
    );
    const prior = PRIOR[id];
    const alreadyHad =
      (prior !== undefined && c.patient.priorVaccines.includes(prior)) ||
      (id === "polio" && c.patient.priorVaccines.includes("polioAdultBooster"));
    const notes = [...new Set(list.flatMap((x) => x.notes ?? []))];
    const cautions = tier === "not-indicated" ? [] : cautionsFor(id, c);

    if (id === "yellowFever" && alreadyHad) {
      notes.unshift(
        "Documented prior dose: one dose gives long-lasting protection and the ICVP is valid for life. Extra doses are advised if the first dose was given in pregnancy, after a stem cell transplant, or every 10 years for people living with HIV; a booster can be considered if 10 or more years have passed and exposure will be high.",
      );
    }
    if (
      id === "yellowFever" &&
      tier === "required" &&
      cautions.some((x) => x.level === "contraindicated")
    ) {
      notes.push(
        "If the vaccine is withheld for a medical contraindication, complete the Medical Contraindications section of the ICVP and give a signed, dated waiver letter; the destination may not accept a waiver, so the traveler should check with the embassy.",
      );
    }
    if (id === "mmr" && c.patient.ageYears >= 18) {
      notes.push(
        "Box 4.11.1 gives the 2-dose adult recommendation for adults born in or after 1957.",
      );
    }

    items.push({
      id,
      name: rule.name,
      tier,
      reasons: [...new Set(list.map((x) => x.reason))],
      destinations: [...new Set(list.map((x) => x.destination))],
      schedules: tier === "not-indicated" || alreadyHad ? [] : schedulesFor(id, c, today),
      cautions,
      notes,
      alreadyHad,
      live: rule.live,
      citations: [
        ...rule.citations,
        ...list.map((x) => x.citation).filter((x): x is Citation => Boolean(x)),
      ],
    });
  }

  // Two injectable live vaccines in one plan: give same day or a month apart.
  const liveInPlan = items.filter(
    (x) =>
      (x.id === "yellowFever" || x.id === "mmr") && x.tier !== "not-indicated" && !x.alreadyHad,
  );
  if (liveInPlan.length === 2) {
    for (const x of liveInPlan) {
      x.notes.push(
        "Yellow fever and MMR are both live vaccines: give them on the same day or 1 month apart (1 month apart is best when possible).",
      );
    }
  }
  return items;
}
