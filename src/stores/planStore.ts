import { create } from "zustand";

import { addDays, todayIso } from "@/lib/engine/dates";
import { CaseSchema, type DrugId, type TravelCase } from "@/lib/engine/types";

/**
 * The case being planned. Lives in tab memory only. When the clinician turns on "Keep this
 * session", it is mirrored to sessionStorage (cleared when the tab closes), never to
 * localStorage, IndexedDB or a server.
 */

export const SESSION_KEY = "travelmedsignpost.session.v1";

export type WeightUnit = "lb" | "kg";

export function emptyCase(today: string = todayIso()): TravelCase {
  return {
    stops: [],
    departureDate: addDays(today, 42),
    tripLengthDays: 14,
    activities: [],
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
    },
  };
}

export const LB_PER_KG = 2.20462;

interface PlanState {
  draft: TravelCase;
  weightUnit: WeightUnit;
  /** What the clinician typed in the weight box, in `weightUnit`. */
  weightText: string;
  /** The case the current plan was built from (null until "Build plan"). */
  submitted: TravelCase | null;
  chosenDrug: DrugId | null;
  keepSession: boolean;

  setDraft: (updater: (draft: TravelCase) => TravelCase) => void;
  setPatient: (patch: Partial<TravelCase["patient"]>) => void;
  setWeight: (text: string, unit?: WeightUnit) => void;
  setWeightUnit: (unit: WeightUnit) => void;
  loadCase: (c: TravelCase) => void;
  submit: () => void;
  reset: () => void;
  setChosenDrug: (drug: DrugId | null) => void;
  setKeepSession: (value: boolean) => void;
  restoreSession: () => void;
}

function parseWeight(text: string, unit: WeightUnit): number | null {
  const n = Number(text.replace(",", "."));
  if (!text.trim() || !Number.isFinite(n) || n <= 0) return null;
  const kg = unit === "kg" ? n : n / LB_PER_KG;
  return Math.round(kg * 10) / 10;
}

function weightToText(kg: number | null, unit: WeightUnit): string {
  if (kg === null) return "";
  return String(Math.round((unit === "kg" ? kg : kg * LB_PER_KG) * 10) / 10);
}

function persist(state: Pick<PlanState, "keepSession" | "draft" | "weightUnit" | "submitted">) {
  if (typeof sessionStorage === "undefined") return;
  try {
    if (!state.keepSession) sessionStorage.removeItem(SESSION_KEY);
    else
      sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          draft: state.draft,
          weightUnit: state.weightUnit,
          submitted: state.submitted,
        }),
      );
  } catch {
    // Storage full or blocked: the session simply is not kept.
  }
}

export const usePlanStore = create<PlanState>()((set, get) => ({
  draft: emptyCase(),
  weightUnit: "lb",
  weightText: "",
  submitted: null,
  chosenDrug: null,
  keepSession: false,

  setDraft: (updater) => {
    set((s) => ({ draft: updater(s.draft) }));
    persist(get());
  },
  setPatient: (patch) => {
    set((s) => ({ draft: { ...s.draft, patient: { ...s.draft.patient, ...patch } } }));
    persist(get());
  },
  setWeight: (text, unit) => {
    const u = unit ?? get().weightUnit;
    set((s) => ({
      weightText: text,
      weightUnit: u,
      draft: { ...s.draft, patient: { ...s.draft.patient, weightKg: parseWeight(text, u) } },
    }));
    persist(get());
  },
  setWeightUnit: (unit) => {
    set((s) => ({ weightUnit: unit, weightText: weightToText(s.draft.patient.weightKg, unit) }));
    persist(get());
  },
  loadCase: (c) => {
    set((s) => ({
      draft: c,
      submitted: c,
      chosenDrug: null,
      weightText: weightToText(c.patient.weightKg, s.weightUnit),
    }));
    persist(get());
  },
  submit: () => {
    set((s) => ({ submitted: s.draft, chosenDrug: null }));
    persist(get());
  },
  reset: () => {
    set({ draft: emptyCase(), submitted: null, chosenDrug: null, weightText: "" });
    persist(get());
  },
  setChosenDrug: (drug) => set({ chosenDrug: drug }),
  setKeepSession: (value) => {
    set({ keepSession: value });
    persist(get());
  },
  restoreSession: () => {
    if (typeof sessionStorage === "undefined") return;
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        draft?: unknown;
        weightUnit?: unknown;
        submitted?: unknown;
      };
      const draft = CaseSchema.safeParse(parsed.draft);
      if (!draft.success) return;
      const submitted = CaseSchema.safeParse(parsed.submitted);
      const unit: WeightUnit = parsed.weightUnit === "kg" ? "kg" : "lb";
      set({
        keepSession: true,
        draft: draft.data,
        weightUnit: unit,
        weightText: weightToText(draft.data.patient.weightKg, unit),
        submitted: submitted.success ? submitted.data : null,
      });
    } catch {
      // Corrupt session data is ignored.
    }
  },
}));
