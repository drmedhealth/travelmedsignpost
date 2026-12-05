import { describe, expect, it } from "vitest";
import { z } from "zod";

import { ADVICE } from "./advice";
import { DESTINATIONS, DestinationSchema, POPULAR_SLUGS, getDestination } from "./destinations";
import { MED_INTERACTIONS, MEDICATIONS, PLAN_INTERACTIONS } from "./interactions";
import { MALARIA_DRUGS } from "./malariaDrugs";
import { DATA_VERIFIED_ON, SOURCES, type Citation } from "./sources";
import { VACCINES } from "./vaccines";

const SourceSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(5),
  publisher: z.string().min(3),
  url: z.url().refine((u) => u.startsWith("https://"), "https only"),
  pageDate: z.iso.date().optional(),
  verifiedOn: z.iso.date(),
});

const CitationSchema = z.object({
  source: z.enum(Object.keys(SOURCES) as [string, ...string[]]),
  section: z.string().min(3),
});

function allCitations(): Citation[] {
  const out: Citation[] = [];
  for (const v of Object.values(VACCINES)) {
    out.push(
      ...v.citations,
      ...v.cautions.map((c) => c.citation),
      ...v.schedules.map((s) => s.citation),
    );
  }
  for (const d of Object.values(MALARIA_DRUGS)) out.push(...d.citations);
  for (const i of [...MED_INTERACTIONS, ...PLAN_INTERACTIONS]) out.push(i.citation);
  for (const a of Object.values(ADVICE)) out.push(...a.citations);
  return out;
}

describe("sources", () => {
  it("every source has a title, official https URL and verifiedOn date", () => {
    for (const [id, s] of Object.entries(SOURCES)) {
      expect(SourceSchema.parse(s).id).toBe(id);
      expect(s.url).toMatch(/^https:\/\/(www\.cdc\.gov|wwwnc\.cdc\.gov|dailymed\.nlm\.nih\.gov)\//);
      expect(s.verifiedOn).toBe(DATA_VERIFIED_ON);
    }
  });

  it("every rule citation names a known source and an exact section", () => {
    const citations = allCitations();
    expect(citations.length).toBeGreaterThan(80);
    for (const c of citations) CitationSchema.parse(c);
  });
});

describe("rules tables", () => {
  it("vaccine rules carry a summary, ids and cited schedules", () => {
    for (const [id, v] of Object.entries(VACCINES)) {
      expect(v.id).toBe(id);
      expect(v.summary.length).toBeGreaterThan(20);
      expect(v.citations.length).toBeGreaterThan(0);
      for (const s of v.schedules) {
        expect(s.lastDoseDay).toBeGreaterThanOrEqual(0);
        if (s.completeBeforeDays !== null) expect(s.completeBeforeDays).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("malaria drugs have CDC timing and Table 4.10.3 citations", () => {
    for (const d of Object.values(MALARIA_DRUGS)) {
      expect(d.timing.startDaysBefore).toBeGreaterThan(0);
      expect(d.timing.continueDaysAfter).toBeGreaterThanOrEqual(7);
      expect(d.citations.some((c) => c.section.includes("4.10.3"))).toBe(true);
    }
  });

  it("interaction rules reference pick-list medicines and have unique ids", () => {
    const meds = new Set(MEDICATIONS.map((m) => m.id));
    const ids = new Set<string>();
    for (const r of MED_INTERACTIONS) {
      for (const m of r.meds) expect(meds.has(m)).toBe(true);
      expect(ids.has(r.id)).toBe(false);
      ids.add(r.id);
      expect(r.summary.length).toBeGreaterThan(10);
      expect(r.action.length).toBeGreaterThan(5);
    }
    // Every pick-list medicine is used by at least one rule (or by the patient rules).
    const used = new Set(MED_INTERACTIONS.flatMap((r) => r.meds));
    for (const m of MEDICATIONS) {
      if (m.id === "immunosuppressant") continue;
      expect(used.has(m.id), m.id).toBe(true);
    }
  });
});

describe("destinations (CDC extract)", () => {
  it("validates every destination against the schema", () => {
    expect(DESTINATIONS.length).toBeGreaterThanOrEqual(240);
    for (const d of DESTINATIONS) DestinationSchema.parse(d);
  });

  it("has unique slugs and every popular destination", () => {
    expect(new Set(DESTINATIONS.map((d) => d.slug)).size).toBe(DESTINATIONS.length);
    for (const s of POPULAR_SLUGS) expect(getDestination(s), s).toBeDefined();
  });

  it("matches spot checks against the CDC pages", () => {
    const kenya = getDestination("kenya");
    expect(kenya?.malaria?.resistance).toEqual(["Chloroquine"]);
    expect(kenya?.malaria?.prophylaxis[0]?.drugs).toEqual([
      "atovaquone-proguanil",
      "doxycycline",
      "mefloquine",
      "tafenoquine",
    ]);
    expect(kenya?.yellowFever?.cdcLevel).toBe("recommended");
    expect(kenya?.yellowFever?.requiredFromRiskCountries).toBe(true);

    const mexico = getDestination("mexico");
    expect(mexico?.malaria?.prophylaxis[0]?.drugs).toContain("chloroquine");
    expect(mexico?.malaria?.prophylaxis[1]?.none).toBe(true);

    expect(getDestination("ghana")?.yellowFever?.requiredForAllArrivals).toBe(true);
    expect(getDestination("france")?.malaria).toBeNull();
    expect(getDestination("saudi-arabia")?.vaccines.meningococcal).toBe("hajj-umrah-required");
    expect(getDestination("thailand")?.vaccines.je?.level).toBe("risk-based");
  });

  it("records the malaria table update date for every malaria row", () => {
    const withMalaria = DESTINATIONS.filter((d) => d.malaria);
    expect(withMalaria.length).toBeGreaterThan(80);
    // Iran's CDC row carries no "Updated" stamp; the UI then shows only our verifiedOn date.
    const undated = withMalaria.filter((d) => !d.malaria?.cdcUpdated).map((d) => d.slug);
    expect(undated).toEqual(["iran"]);
  });
});
