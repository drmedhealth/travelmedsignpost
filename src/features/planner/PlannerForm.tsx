"use client";

import { ArrowDown, ArrowUp, MapPin, Plus, RotateCcw, Sparkles, X } from "lucide-react";
import { useId, useMemo, useState, type ReactNode } from "react";

import { Segmented } from "@/components/ui/Segmented";
import { Switch } from "@/components/ui/Switch";
import { DESTINATIONS, POPULAR_SLUGS, getDestination } from "@/data/destinations";
import { MEDICATIONS } from "@/data/interactions";
import type { Activity, Allergy, MedId, PriorVaccine } from "@/lib/engine/types";
import { cn } from "@/lib/utils/cn";
import { usePlanStore } from "@/stores/planStore";

const ACTIVITIES: readonly { id: Activity; label: string }[] = [
  { id: "rural", label: "Rural or remote areas" },
  { id: "outdoor", label: "Hiking, camping, outdoor" },
  { id: "animal-contact", label: "Animal contact" },
  { id: "caving", label: "Caving (bats)" },
  { id: "healthcare-work", label: "Healthcare work" },
  { id: "vfr", label: "Visiting friends or relatives (VFR)" },
  { id: "street-food", label: "Street food" },
  { id: "high-altitude", label: "High altitude (sleeping ≥8,000 ft)" },
  { id: "hajj-umrah", label: "Hajj or Umrah" },
  { id: "sexual-exposure", label: "Possible new sexual partners" },
];

const ALLERGIES: readonly { id: Allergy; label: string }[] = [
  { id: "egg", label: "Egg or chicken protein" },
  { id: "gelatin", label: "Gelatin" },
  { id: "yeast", label: "Yeast" },
  { id: "neomycin", label: "Neomycin" },
  { id: "tetracycline", label: "Tetracyclines" },
  { id: "mefloquine-quinine", label: "Mefloquine, quinine or quinidine" },
];

const PRIOR: readonly { id: PriorVaccine; label: string }[] = [
  { id: "yellowFever", label: "Yellow fever" },
  { id: "hepA", label: "Hepatitis A (series started or done)" },
  { id: "hepB", label: "Hepatitis B (series complete)" },
  { id: "typhoid", label: "Typhoid (still in date)" },
  { id: "mmr", label: "MMR: 2 documented doses" },
  { id: "polioPrimary", label: "Polio: childhood series complete" },
  { id: "polioAdultBooster", label: "Polio: adult booster given" },
  { id: "rabiesPrep", label: "Rabies PrEP" },
  { id: "je", label: "Japanese encephalitis" },
  { id: "menacwy", label: "MenACWY within 5 years" },
  { id: "cholera", label: "Cholera" },
  { id: "chikungunya", label: "Chikungunya" },
  { id: "mpox", label: "Mpox (2 doses)" },
];

function toggle<T>(list: readonly T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function Chip({
  pressed,
  onClick,
  children,
  testId,
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
  testId?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      data-testid={testId}
      className={cn("chip text-left", pressed && "chip-active")}
    >
      {children}
    </button>
  );
}

function Check({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  const id = useId();
  return (
    <div className="flex items-start gap-2.5">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 size-4 shrink-0 accent-primary"
      />
      <label htmlFor={id} className="text-sm leading-snug text-ink">
        {label}
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </label>
    </div>
  );
}

function Fieldset({
  legend,
  children,
  className,
}: {
  legend: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <fieldset
      className={cn("min-w-0 rounded-3xl border border-line/25 bg-surface p-5 sm:p-6", className)}
    >
      <legend className="px-1 font-display text-lg font-extrabold text-ink">{legend}</legend>
      <div className="mt-2 space-y-5">{children}</div>
    </fieldset>
  );
}

export function PlannerForm({ onSubmit }: { onSubmit: () => void }) {
  const draft = usePlanStore((s) => s.draft);
  const setDraft = usePlanStore((s) => s.setDraft);
  const setPatient = usePlanStore((s) => s.setPatient);
  const weightText = usePlanStore((s) => s.weightText);
  const weightUnit = usePlanStore((s) => s.weightUnit);
  const setWeight = usePlanStore((s) => s.setWeight);
  const setWeightUnit = usePlanStore((s) => s.setWeightUnit);
  const reset = usePlanStore((s) => s.reset);
  const keepSession = usePlanStore((s) => s.keepSession);
  const setKeepSession = usePlanStore((s) => s.setKeepSession);
  const [pick, setPick] = useState("");
  const p = draft.patient;

  const sorted = useMemo(() => [...DESTINATIONS].sort((a, b) => a.name.localeCompare(b.name)), []);
  const addStop = () => {
    if (!pick) return;
    setDraft((d) => ({ ...d, stops: [...d.stops, { slug: pick, region: "" }].slice(0, 8) }));
    setPick("");
  };
  const move = (i: number, delta: number) =>
    setDraft((d) => {
      const stops = [...d.stops];
      const j = i + delta;
      const a = stops[i];
      const b = stops[j];
      if (!a || !b) return d;
      stops[i] = b;
      stops[j] = a;
      return { ...d, stops };
    });

  const ageId = useId();
  const monthsId = useId();
  const weightId = useId();
  const departId = useId();
  const lengthId = useId();
  const pickId = useId();
  const immunoId = useId();
  const g6pdId = useId();
  const psychId = useId();

  const canSubmit = draft.stops.length > 0;

  return (
    <form
      aria-label="Trip and patient details"
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (canSubmit) onSubmit();
      }}
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Fieldset legend="Itinerary">
          <div>
            <label htmlFor={pickId} className="label">
              Add a destination (in travel order)
            </label>
            <div className="flex gap-2">
              <select
                id={pickId}
                className="input min-w-0"
                value={pick}
                onChange={(e) => setPick(e.target.value)}
                data-testid="destination-select"
              >
                <option value="">Choose a country or territory…</option>
                <optgroup label="Common travel-clinic destinations">
                  {POPULAR_SLUGS.map((slug) => (
                    <option key={`p-${slug}`} value={slug}>
                      {getDestination(slug)?.name ?? slug}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={`All ${sorted.length} CDC destinations`}>
                  {sorted.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.name}
                    </option>
                  ))}
                </optgroup>
              </select>
              <button
                type="button"
                className="btn-primary shrink-0 btn-sm"
                onClick={addStop}
                disabled={!pick}
                data-testid="add-destination"
              >
                <Plus aria-hidden className="size-4" /> Add
              </button>
            </div>
            <p className="mt-1.5 text-xs text-muted">
              Order matters: some countries require yellow fever vaccination when you arrive from a
              country with yellow fever risk.
            </p>
          </div>

          {draft.stops.length > 0 && (
            <ol className="space-y-2" aria-label="Stops">
              {draft.stops.map((s, i) => {
                const d = getDestination(s.slug);
                return (
                  <li
                    key={`${s.slug}-${i}`}
                    className="rounded-2xl border border-line/30 bg-surface-2 p-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-sun font-mono text-xs font-bold text-sun-ink">
                        {i + 1}
                      </span>
                      <MapPin aria-hidden className="size-4 shrink-0 text-primary" />
                      <span className="min-w-0 flex-1 truncate font-semibold">
                        {d?.name ?? s.slug}
                      </span>
                      <button
                        type="button"
                        className="rounded-full p-1.5 hover:bg-surface disabled:opacity-30"
                        onClick={() => move(i, -1)}
                        disabled={i === 0}
                        aria-label={`Move ${d?.name ?? s.slug} earlier`}
                      >
                        <ArrowUp aria-hidden className="size-4" />
                      </button>
                      <button
                        type="button"
                        className="rounded-full p-1.5 hover:bg-surface disabled:opacity-30"
                        onClick={() => move(i, 1)}
                        disabled={i === draft.stops.length - 1}
                        aria-label={`Move ${d?.name ?? s.slug} later`}
                      >
                        <ArrowDown aria-hidden className="size-4" />
                      </button>
                      <button
                        type="button"
                        className="rounded-full p-1.5 hover:bg-surface"
                        onClick={() =>
                          setDraft((x) => ({ ...x, stops: x.stops.filter((_, k) => k !== i) }))
                        }
                        aria-label={`Remove ${d?.name ?? s.slug}`}
                      >
                        <X aria-hidden className="size-4" />
                      </button>
                    </div>
                    <label className="mt-2 block text-xs font-semibold text-muted">
                      Regions or cities (optional, shown on the plan; never sent to AI)
                      <input
                        className="input mt-1 py-1.5 text-sm"
                        value={s.region}
                        maxLength={120}
                        placeholder="e.g. game parks, Cusco"
                        onChange={(e) =>
                          setDraft((x) => ({
                            ...x,
                            stops: x.stops.map((st, k) =>
                              k === i ? { ...st, region: e.target.value } : st,
                            ),
                          }))
                        }
                      />
                    </label>
                  </li>
                );
              })}
            </ol>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={departId} className="label">
                Departure date
              </label>
              <input
                id={departId}
                type="date"
                className="input"
                value={draft.departureDate}
                onChange={(e) =>
                  e.target.value && setDraft((d) => ({ ...d, departureDate: e.target.value }))
                }
              />
            </div>
            <div>
              <label htmlFor={lengthId} className="label">
                Trip length (days)
              </label>
              <input
                id={lengthId}
                type="number"
                inputMode="numeric"
                min={1}
                max={730}
                className="input"
                value={draft.tripLengthDays}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    tripLengthDays: Math.max(
                      1,
                      Math.min(730, Math.round(Number(e.target.value) || 1)),
                    ),
                  }))
                }
              />
            </div>
          </div>

          <div>
            <p className="label" id="activities-label">
              Travel style and activities
            </p>
            <div className="flex flex-wrap gap-2" role="group" aria-labelledby="activities-label">
              {ACTIVITIES.map((a) => (
                <Chip
                  key={a.id}
                  pressed={draft.activities.includes(a.id)}
                  onClick={() =>
                    setDraft((d) => ({ ...d, activities: toggle(d.activities, a.id) }))
                  }
                >
                  {a.label}
                </Chip>
              ))}
            </div>
          </div>
        </Fieldset>

        <Fieldset legend="Patient (no identifiers)">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor={ageId} className="label">
                Age (years)
              </label>
              <input
                id={ageId}
                type="number"
                inputMode="numeric"
                min={0}
                max={90}
                className="input"
                value={p.ageYears}
                onChange={(e) =>
                  setPatient({
                    ageYears: Math.max(0, Math.min(90, Math.round(Number(e.target.value) || 0))),
                  })
                }
              />
              <p className="mt-1 text-xs text-muted">90 means 90 or older.</p>
            </div>
            {p.ageYears < 2 && (
              <div>
                <label htmlFor={monthsId} className="label">
                  + months
                </label>
                <input
                  id={monthsId}
                  type="number"
                  min={0}
                  max={11}
                  className="input"
                  value={p.ageMonths}
                  onChange={(e) =>
                    setPatient({
                      ageMonths: Math.max(0, Math.min(11, Math.round(Number(e.target.value) || 0))),
                    })
                  }
                />
              </div>
            )}
            <div className={p.ageYears < 2 ? "" : "sm:col-span-2"}>
              <label htmlFor={weightId} className="label">
                Weight {p.ageYears < 18 ? "(needed for child doses)" : "(optional)"}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  id={weightId}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.1"
                  className="input w-28"
                  value={weightText}
                  onChange={(e) => setWeight(e.target.value)}
                  data-testid="weight-input"
                />
                <Segmented
                  label="Weight unit"
                  size="sm"
                  value={weightUnit}
                  onChange={setWeightUnit}
                  options={[
                    { value: "lb", label: "lb" },
                    { value: "kg", label: "kg" },
                  ]}
                />
              </div>
              {p.weightKg !== null && weightUnit === "lb" && (
                <p className="mt-1 text-xs text-muted" data-testid="weight-kg">
                  = {p.weightKg} kg
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Check
              checked={p.pregnant}
              onChange={(v) => setPatient({ pregnant: v })}
              label="Pregnant"
            />
            <Check
              checked={p.breastfeeding}
              onChange={(v) => setPatient({ breastfeeding: v })}
              label="Breastfeeding"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={immunoId} className="label">
                Immunocompromise
              </label>
              <select
                id={immunoId}
                className="input"
                value={p.immuno}
                onChange={(e) => setPatient({ immuno: e.target.value as typeof p.immuno })}
              >
                <option value="none">None</option>
                <option value="moderate">Limited (e.g. asymptomatic HIV, CD4 200–499)</option>
                <option value="severe">
                  Severe (CD4 &lt;200, immunosuppressive therapy, malignancy, transplant)
                </option>
              </select>
            </div>
            <div>
              <label htmlFor={g6pdId} className="label">
                G6PD status
              </label>
              <select
                id={g6pdId}
                className="input"
                value={p.g6pd}
                onChange={(e) => setPatient({ g6pd: e.target.value as typeof p.g6pd })}
              >
                <option value="unknown">Unknown / not tested</option>
                <option value="normal">Normal (documented quantitative test)</option>
                <option value="deficient">Deficient</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor={psychId} className="label">
                Psychiatric history
              </label>
              <select
                id={psychId}
                className="input"
                value={p.psychiatric}
                onChange={(e) =>
                  setPatient({ psychiatric: e.target.value as typeof p.psychiatric })
                }
              >
                <option value="none">None</option>
                <option value="depression-anxiety">
                  Depression, anxiety disorder or other major psychiatric disorder
                </option>
                <option value="psychosis">Psychotic disorder or schizophrenia</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Check
              checked={p.severeRenalImpairment}
              onChange={(v) => setPatient({ severeRenalImpairment: v })}
              label="Severe renal impairment"
              hint="Creatinine clearance <30 mL/min"
            />
            <Check
              checked={p.seizureHistory}
              onChange={(v) => setPatient({ seizureHistory: v })}
              label="Seizure history"
            />
            <Check
              checked={p.cardiacConduction}
              onChange={(v) => setPatient({ cardiacConduction: v })}
              label="Cardiac conduction abnormality"
            />
            <Check
              checked={p.psoriasis}
              onChange={(v) => setPatient({ psoriasis: v })}
              label="Psoriasis"
            />
            <Check
              checked={p.thymusDisorder}
              onChange={(v) => setPatient({ thymusDisorder: v })}
              label="Thymus disorder"
              hint="With abnormal immune cell function"
            />
          </div>

          <div>
            <p className="label" id="allergy-label">
              Allergies
            </p>
            <div className="flex flex-wrap gap-2" role="group" aria-labelledby="allergy-label">
              {ALLERGIES.map((a) => (
                <Chip
                  key={a.id}
                  pressed={p.allergies.includes(a.id)}
                  onClick={() => setPatient({ allergies: toggle(p.allergies, a.id) })}
                >
                  {a.label}
                </Chip>
              ))}
            </div>
          </div>
        </Fieldset>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Fieldset legend="Already vaccinated (documented)">
          <div className="grid gap-3 sm:grid-cols-2">
            {PRIOR.map((v) => (
              <Check
                key={v.id}
                checked={p.priorVaccines.includes(v.id)}
                onChange={() => setPatient({ priorVaccines: toggle(p.priorVaccines, v.id) })}
                label={v.label}
              />
            ))}
          </div>
        </Fieldset>
        <Fieldset legend="Current medications">
          <div className="grid gap-3 sm:grid-cols-2">
            {MEDICATIONS.map((m) => (
              <Check
                key={m.id}
                checked={p.meds.includes(m.id)}
                onChange={() => setPatient({ meds: toggle(p.meds, m.id as MedId) })}
                label={m.label}
                hint={m.examples}
              />
            ))}
          </div>
          <p className="text-xs text-muted">
            Only label-verified pairs are checked. A missing flag does not mean a combination is
            safe.
          </p>
        </Fieldset>
      </div>

      <div className="no-print flex flex-col gap-4 rounded-3xl border border-line/25 bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="sm:max-w-md">
          <Switch
            id="keep-session"
            checked={keepSession}
            onChange={setKeepSession}
            label="Keep this session"
            description="Off by default. Keeps the case in this tab's session storage until the tab closes. Never uploaded."
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-ghost" onClick={reset}>
            <RotateCcw aria-hidden className="size-4" /> Clear
          </button>
          <button
            type="submit"
            className="btn-sun btn-lg shadow-card"
            disabled={!canSubmit}
            data-testid="build-plan"
          >
            <Sparkles aria-hidden className="size-5" /> Build plan
          </button>
        </div>
      </div>
      {!canSubmit && (
        <p className="text-sm text-muted">Add at least one destination to build a plan.</p>
      )}
    </form>
  );
}
