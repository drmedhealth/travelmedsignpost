import { describe, expect, it } from "vitest";

import { buildPlan } from "@/lib/engine/plan";
import { SAMPLES } from "@/lib/engine/samples";

import { timelineMilestones } from "./TravelPass";

const TODAY = "2026-12-05";

function planFor(id: string) {
  const sample = SAMPLES.find((s) => s.id === id);
  if (!sample) throw new Error(`missing sample ${id}`);
  return buildPlan(sample.build(TODAY), TODAY);
}

describe("start-by timeline", () => {
  it("uses the single-antigen hepatitis A schedule, not combined hep A/B", () => {
    const plan = planFor("safari");
    const hepA = timelineMilestones(plan, null).filter((m) => m.label === "Hepatitis A");
    expect(hepA).toHaveLength(1);
    expect(hepA[0]?.detail).toMatch(/Havrix or Vaqta/);
    expect(hepA[0]?.detail).not.toMatch(/Twinrix/);
    expect(hepA[0]?.date).toBe(TODAY);
  });

  it("is sorted by date and ends with departure", () => {
    const plan = planFor("safari");
    const items = timelineMilestones(plan, null);
    const dates = items.map((m) => m.date);
    expect([...dates].sort()).toEqual(dates);
    expect(items.at(-1)?.kind).toBe("departure");
    expect(items.at(-1)?.date).toBe(plan.departureDate);
  });
});
