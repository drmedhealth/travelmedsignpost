import { describe, expect, it } from "vitest";

import { addDays, daysBetween, formatDate, isIsoDate, overlapsMonths } from "./dates";
import { planToHandout } from "./handout";
import { assessDrug } from "./malaria";
import { planToNote } from "./note";
import { buildPlan } from "./plan";
import { SAMPLES } from "./samples";
import type { TravelCase } from "./types";

const TODAY = "2027-01-04";

function makeCase(
  over: Partial<TravelCase> = {},
  patient: Partial<TravelCase["patient"]> = {},
): TravelCase {
  return {
    stops: [{ slug: "kenya", region: "" }],
    departureDate: "2027-03-01",
    tripLengthDays: 14,
    activities: [],
    ...over,
    patient: {
      ageYears: 35,
      ageMonths: 0,
      weightKg: null,
      pregnant: false,
      breastfeeding: false,
      immuno: "none",
      thymusDisorder: false,
      allergies: [],
      priorVaccines: [],
      g6pd: "unknown",
      severeRenalImpairment: false,
      psychiatric: "none",
      seizureHistory: false,
      cardiacConduction: false,
      psoriasis: false,
      meds: [],
      ...patient,
    },
  };
}

const vaccine = (c: TravelCase, id: string) =>
  buildPlan(c, TODAY).vaccines.find((v) => v.id === id);
const kenyaOptions = (c: TravelCase) => buildPlan(c, TODAY).malaria[0]?.areas[0]?.options ?? [];

describe("dates", () => {
  it("adds days across month and leap boundaries in UTC", () => {
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2027-03-01", -10)).toBe("2027-02-19");
    expect(daysBetween("2027-01-01", "2027-02-01")).toBe(31);
    expect(formatDate("2027-03-04")).toBe("Mar 4, 2027");
    expect(isIsoDate("2027-02-30")).toBe(false);
  });

  it("detects overlap with the meningitis season", () => {
    expect(overlapsMonths("2027-07-01", 30, [12, 1, 2, 3, 4, 5, 6])).toBe(false);
    expect(overlapsMonths("2027-11-20", 20, [12, 1, 2, 3, 4, 5, 6])).toBe(true);
  });
});

describe("yellow fever", () => {
  it("is required for entry where all arrivals need it (Ghana)", () => {
    const v = vaccine(makeCase({ stops: [{ slug: "ghana", region: "" }] }), "yellowFever");
    expect(v?.tier).toBe("required");
    expect(v?.notes.join(" ")).toMatch(/entry requirements can change/i);
    expect(v?.schedules[0]?.startBy).toBe("2027-02-19");
  });

  it("is required when arriving from a YF-risk country (Kenya then India)", () => {
    const c = makeCase({
      stops: [
        { slug: "kenya", region: "" },
        { slug: "india", region: "" },
      ],
    });
    const v = vaccine(c, "yellowFever");
    expect(v?.tier).toBe("required");
    expect(v?.reasons.some((r) => r.includes("India") && r.includes("Kenya"))).toBe(true);
  });

  it("is only recommended for Kenya when arriving directly from the US", () => {
    expect(vaccine(makeCase(), "yellowFever")?.tier).toBe("recommended");
  });

  it("is not indicated for India alone, but shows the entry rule", () => {
    const v = vaccine(makeCase({ stops: [{ slug: "india", region: "" }] }), "yellowFever");
    expect(v?.tier).toBe("not-indicated");
  });

  it("flags contraindications and the waiver route in pregnancy-plus-immunosuppression", () => {
    const v = vaccine(
      makeCase(
        { stops: [{ slug: "ghana", region: "" }] },
        { meds: ["immunosuppressant"], pregnant: true },
      ),
      "yellowFever",
    );
    expect(v?.cautions.some((x) => x.level === "contraindicated")).toBe(true);
    expect(v?.cautions.some((x) => x.text.includes("Pregnancy"))).toBe(true);
    expect(v?.notes.join(" ")).toMatch(/waiver/);
  });

  it("is not required below the entry age threshold", () => {
    const v = vaccine(
      makeCase({ stops: [{ slug: "ghana", region: "" }] }, { ageYears: 0, ageMonths: 5 }),
      "yellowFever",
    );
    expect(v?.tier).not.toBe("required");
  });

  it("flags egg allergy as a contraindication", () => {
    const v = vaccine(makeCase({}, { allergies: ["egg"] }), "yellowFever");
    expect(v?.cautions.map((x) => x.level)).toContain("contraindicated");
  });
});

describe("other vaccines", () => {
  it("recommends typhoid for Kenya and computes start-by dates for both products", () => {
    const v = vaccine(makeCase(), "typhoid");
    expect(v?.tier).toBe("recommended");
    expect(v?.schedules.map((s) => s.startBy)).toEqual(["2027-02-15", "2027-02-16"]);
  });

  it("drops oral Ty21a in pregnancy and immunocompromise", () => {
    const v = vaccine(makeCase({}, { pregnant: true }), "typhoid");
    expect(v?.schedules.some((s) => s.label.startsWith("Ty21a"))).toBe(false);
    expect(v?.cautions[0]?.level).toBe("contraindicated");
  });

  it("marks late schedules when departure is too close", () => {
    const v = vaccine(makeCase({ departureDate: "2027-01-10" }), "typhoid");
    expect(v?.schedules.every((s) => s.late)).toBe(true);
    expect(buildPlan(makeCase({ departureDate: "2027-01-10" }), TODAY).alerts[0]).toMatch(/6 days/);
  });

  it("makes typhoid 'consider' only with CDC's risk factors where typhoid is for some travelers", () => {
    const base = makeCase({ stops: [{ slug: "costa-rica", region: "" }] });
    expect(vaccine(base, "typhoid")?.tier).toBe("not-indicated");
    expect(vaccine({ ...base, activities: ["vfr"] }, "typhoid")?.tier).toBe("consider");
  });

  it("recommends JE for long stays and considers it for short rural trips only", () => {
    const thai = (days: number, activities: TravelCase["activities"] = []) =>
      vaccine(
        makeCase({ stops: [{ slug: "thailand", region: "" }], tripLengthDays: days, activities }),
        "je",
      );
    expect(thai(45)?.tier).toBe("recommended");
    expect(thai(10, ["rural"])?.tier).toBe("consider");
    expect(thai(10)?.tier).toBe("not-indicated");
  });

  it("considers rabies PrEP for animal contact and caving", () => {
    expect(vaccine(makeCase({ activities: ["animal-contact"] }), "rabies")?.tier).toBe("consider");
    expect(vaccine(makeCase(), "rabies")?.tier).toBe("not-indicated");
  });

  it("applies the meningitis-belt season to the trip dates", () => {
    const c = (date: string) =>
      makeCase({ stops: [{ slug: "mali", region: "" }], departureDate: date });
    expect(vaccine(c("2027-03-01"), "menacwy")?.tier).toBe("recommended");
    expect(vaccine(c("2027-08-01"), "menacwy")?.tier).toBe("not-indicated");
  });

  it("requires MenACWY for Hajj or Umrah", () => {
    const c = makeCase({
      stops: [{ slug: "saudi-arabia", region: "" }],
      activities: ["hajj-umrah"],
    });
    expect(vaccine(c, "menacwy")?.tier).toBe("required");
  });

  it("recommends MMR for every traveler 6 months and older, contraindicated in pregnancy", () => {
    expect(vaccine(makeCase(), "mmr")?.tier).toBe("recommended");
    expect(vaccine(makeCase({}, { ageYears: 0, ageMonths: 3 }), "mmr")?.tier).toBe("not-indicated");
    expect(vaccine(makeCase({}, { pregnant: true }), "mmr")?.cautions[0]?.level).toBe(
      "contraindicated",
    );
  });

  it("marks documented prior vaccines as already had, without schedules", () => {
    const v = vaccine(makeCase({}, { priorVaccines: ["hepA"] }), "hepA");
    expect(v?.alreadyHad).toBe(true);
    expect(v?.schedules).toEqual([]);
  });

  it("downgrades hepatitis B to consider at 60 and older where CDC says so", () => {
    expect(vaccine(makeCase({}, { ageYears: 65 }), "hepB")?.tier).toBe("consider");
  });

  it("adds the live-vaccine spacing note when YF and MMR are both due", () => {
    expect(vaccine(makeCase(), "yellowFever")?.notes.join(" ")).toMatch(
      /same day or 1 month apart/,
    );
  });
});

describe("malaria", () => {
  it("lists CDC options for Kenya and excludes primaquine-class drugs without a G6PD test", () => {
    const opts = kenyaOptions(makeCase());
    expect(opts.map((o) => o.drug).sort()).toEqual(
      ["atovaquone-proguanil", "doxycycline", "mefloquine", "tafenoquine"].sort(),
    );
    expect(opts.find((o) => o.drug === "tafenoquine")?.status).toBe("excluded");
    expect(opts.find((o) => o.drug === "atovaquone-proguanil")?.status).toBe("suitable");
  });

  it("allows tafenoquine once G6PD is documented normal in an adult", () => {
    expect(
      kenyaOptions(makeCase({}, { g6pd: "normal" })).find((o) => o.drug === "tafenoquine")?.status,
    ).toBe("suitable");
  });

  it("filters by pregnancy: doxycycline excluded, mefloquine preferred, AP caution", () => {
    const opts = kenyaOptions(makeCase({}, { pregnant: true }));
    expect(opts.find((o) => o.drug === "doxycycline")?.status).toBe("excluded");
    expect(opts.find((o) => o.drug === "atovaquone-proguanil")?.status).toBe("caution");
    expect(opts.find((o) => o.drug === "mefloquine")?.status).toBe("suitable");
  });

  it("excludes mefloquine with psychiatric or seizure history and AP with severe renal impairment", () => {
    const opts = kenyaOptions(
      makeCase({}, { psychiatric: "depression-anxiety", severeRenalImpairment: true }),
    );
    expect(opts.find((o) => o.drug === "mefloquine")?.status).toBe("excluded");
    expect(opts.find((o) => o.drug === "atovaquone-proguanil")?.status).toBe("excluded");
    expect(
      kenyaOptions(makeCase({}, { seizureHistory: true })).find((o) => o.drug === "mefloquine")
        ?.status,
    ).toBe("excluded");
  });

  it("excludes doxycycline under age 8 and gives weight-band child doses", () => {
    const c = makeCase({}, { ageYears: 6, weightKg: 20 });
    expect(assessDrug("doxycycline", c).status).toBe("excluded");
    expect(assessDrug("atovaquone-proguanil", c).childDose).toMatch(/1 pediatric tablet daily/);
    expect(assessDrug("mefloquine", c).childDose).toMatch(/½ tablet weekly/);
    expect(assessDrug("chloroquine", c).childDose).toMatch(/100 mg base weekly/);
    expect(
      assessDrug("atovaquone-proguanil", makeCase({}, { ageYears: 0, weightKg: 4 })).status,
    ).toBe("excluded");
  });

  it("computes start and stop dates from departure and trip length", () => {
    const c = makeCase();
    const ap = assessDrug("atovaquone-proguanil", c);
    expect(ap.startDate).toBe("2027-02-27");
    expect(ap.stopDate).toBe("2027-03-22");
    const mq = assessDrug("mefloquine", c);
    expect(mq.startDate).toBe("2027-02-15");
    expect(mq.stopDate).toBe("2027-04-12");
  });

  it("adds hydroxychloroquine wherever CDC lists chloroquine, and shows no-chemoprophylaxis areas", () => {
    const plan = buildPlan(makeCase({ stops: [{ slug: "mexico", region: "" }] }), TODAY);
    const areas = plan.malaria[0]?.areas ?? [];
    expect(areas[0]?.options.map((o) => o.drug)).toContain("hydroxychloroquine");
    expect(areas[1]?.noChemoprophylaxis).toBe(true);
  });

  it("reports no malaria row for destinations without one", () => {
    expect(
      buildPlan(makeCase({ stops: [{ slug: "france", region: "" }] }), TODAY).malaria[0]?.hasRisk,
    ).toBe(false);
  });
});

describe("interactions", () => {
  it("flags warfarin with atovaquone-proguanil and doxycycline", () => {
    const ids = buildPlan(makeCase({}, { meds: ["warfarin"] }), TODAY).interactions.map(
      (i) => i.id,
    );
    expect(ids).toContain("ap-warfarin:warfarin");
    expect(ids).toContain("doxy-warfarin:warfarin");
  });

  it("flags isotretinoin with doxycycline as avoid, sorted first", () => {
    const list = buildPlan(
      makeCase({}, { meds: ["isotretinoin", "warfarin"] }),
      TODAY,
    ).interactions;
    expect(list[0]?.id).toBe("doxy-isotretinoin:isotretinoin");
    expect(list[0]?.severity).toBe("avoid");
  });

  it("does not flag a drug that is excluded for the patient", () => {
    const list = buildPlan(
      makeCase({}, { meds: ["isotretinoin"], pregnant: true }),
      TODAY,
    ).interactions;
    expect(list.find((i) => i.id.startsWith("doxy-"))).toBeUndefined();
  });

  it("flags oral typhoid timing with antibiotics and proguanil", () => {
    const ids = buildPlan(makeCase({}, { meds: ["antibiotic"] }), TODAY).interactions.map(
      (i) => i.id,
    );
    expect(ids).toContain("ty21a-antibiotics:antibiotic");
    expect(ids).toContain("ty21a-ap");
  });

  it("flags tafenoquine with metformin only when tafenoquine is available", () => {
    const off = buildPlan(makeCase({}, { meds: ["metformin"] }), TODAY).interactions;
    expect(off.find((i) => i.id.startsWith("tq-"))).toBeUndefined();
    const on = buildPlan(makeCase({}, { meds: ["metformin"], g6pd: "normal" }), TODAY).interactions;
    expect(on.find((i) => i.id.startsWith("tq-"))?.severity).toBe("avoid");
  });

  it("flags QT drugs with mefloquine", () => {
    const ids = buildPlan(makeCase({}, { meds: ["qt-drug"] }), TODAY).interactions.map((i) => i.id);
    expect(ids).toContain("mq-qt:qt-drug");
  });
});

describe("outputs", () => {
  it("builds a note with citations, the data date, notices link and review statement", () => {
    const plan = buildPlan(makeCase({}, { meds: ["warfarin"] }), TODAY);
    const note = planToNote(plan, "atovaquone-proguanil");
    expect(note).toMatch(/REFERENCES/);
    expect(note).toMatch(/\[1\] CDC/);
    expect(note).toMatch(/Rules data verified on Dec 5, 2026/);
    expect(note).toMatch(/wwwnc\.cdc\.gov\/travel\/notices/);
    expect(note).toMatch(/must review/);
    expect(note).toMatch(/Chosen: Atovaquone-proguanil/);
    expect(note).toMatch(/not affiliated with CDC/);
  });

  it("builds a traveler handout that only names plan items", () => {
    const plan = buildPlan(makeCase(), TODAY);
    const handout = planToHandout(plan, "doxycycline");
    expect(handout.startsWith("# Your travel health plan: Kenya")).toBe(true);
    expect(handout).toMatch(/Your medicine: Doxycycline/);
    expect(handout).toMatch(/Keep taking it until Apr 12, 2027/);
    expect(handout).not.toMatch(/Japanese encephalitis/i);
  });

  it("builds every sample case without errors", () => {
    for (const s of SAMPLES) {
      const plan = buildPlan(s.build(TODAY), TODAY);
      expect(plan.vaccines.length).toBeGreaterThan(2);
      expect(plan.destinations.length).toBeGreaterThan(0);
    }
  });
});
