import { describe, expect, it } from "vitest";

import { buildPlan } from "@/lib/engine/plan";
import { SAMPLES } from "@/lib/engine/samples";

import {
  aiPayload,
  cleanModelOutput,
  explainMessages,
  explainSystemPrompt,
  findUnplannedTerms,
  handoutMessages,
  handoutSystemPrompt,
} from "./prompts";

const TODAY = "2026-12-05";
const sample = SAMPLES.find((s) => s.id === "safari");
if (!sample) throw new Error("safari sample missing");
const travelCase = {
  ...sample.build(TODAY),
  stops: [{ slug: "kenya", region: "Lodge near Jane Example's village" }],
};
const plan = buildPlan(travelCase, TODAY);

describe("AI payload", () => {
  it("sends only structured fields and never the free-text region notes", () => {
    const json = JSON.stringify(aiPayload(travelCase, plan, null));
    expect(json).not.toContain("Jane Example");
    expect(json).not.toContain("Lodge near");
    expect(json).toContain("vaccine:");
    expect(json).toContain("Kenya");
  });

  it("wraps the case as data in both message builders", () => {
    const explain = explainMessages(travelCase, plan, null)[0]?.text ?? "";
    expect(explain).toContain("<plan>");
    expect(explain).not.toContain("Jane Example");
    const handout = handoutMessages("# Your trip", travelCase, plan, null)[0]?.text ?? "";
    expect(handout).toContain("<handout>\n# Your trip\n</handout>");
  });

  it("system prompts forbid adding vaccines or medicines", () => {
    for (const prompt of [explainSystemPrompt(), handoutSystemPrompt()]) {
      expect(prompt).toMatch(/Never add a vaccine, medicine/);
      expect(prompt).toMatch(/Never change a tier/);
    }
  });
});

describe("findUnplannedTerms", () => {
  it("allows items the plan contains", () => {
    expect(findUnplannedTerms("Yellow fever vaccine is recommended.", "", plan)).toEqual([]);
  });

  it("flags vaccines and medicines the plan does not contain", () => {
    const found = findUnplannedTerms("Consider a dengue vaccine and some ivermectin.", "", plan);
    expect(found).toContain("dengue vaccine");
  });

  it("accepts terms already present in the source handout", () => {
    expect(
      findUnplannedTerms("Dengue is spread by mosquitoes.", "Dengue: avoid bites", plan),
    ).toEqual([]);
  });
});

describe("cleanModelOutput", () => {
  it("strips fences and wrapper tags", () => {
    expect(cleanModelOutput("```markdown\n<handout>\n# Hi\n</handout>\n```")).toBe("# Hi");
  });
});
