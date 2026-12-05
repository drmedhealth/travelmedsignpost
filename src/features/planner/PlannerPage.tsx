"use client";

import { Sparkles } from "lucide-react";
import { useEffect, useMemo } from "react";

import { todayIso } from "@/lib/engine/dates";
import { buildPlan } from "@/lib/engine/plan";
import { SAMPLES } from "@/lib/engine/samples";
import { usePlanStore } from "@/stores/planStore";

import { PlannerForm } from "./PlannerForm";
import { PlanView } from "./PlanView";

/** The planner: example cases, the form, and the plan built from the last submitted case. */
export function PlannerPage() {
  const submitted = usePlanStore((s) => s.submitted);
  const loadCase = usePlanStore((s) => s.loadCase);
  const submit = usePlanStore((s) => s.submit);
  const restoreSession = usePlanStore((s) => s.restoreSession);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const plan = useMemo(() => (submitted ? buildPlan(submitted, todayIso()) : null), [submitted]);

  const showPlan = () => {
    requestAnimationFrame(() =>
      document.getElementById("plan")?.scrollIntoView({ block: "start" }),
    );
  };

  return (
    <div className="container-page space-y-10 py-10 sm:py-14">
      <section aria-labelledby="examples-title" className="no-print">
        <h2 id="examples-title" className="flex items-center gap-2 text-xl">
          <Sparkles aria-hidden className="size-5 text-sun" /> Try an example
        </h2>
        <p className="mt-1 text-sm text-muted">
          Synthetic cases only. Dates are counted from today.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SAMPLES.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="card card-hover h-full w-full p-4 text-left"
                onClick={() => {
                  loadCase(s.build(todayIso()));
                  showPlan();
                }}
                data-testid={`sample-${s.id}`}
              >
                <span className="block font-display font-bold">{s.title}</span>
                <span className="mt-1 block text-sm text-muted">{s.blurb}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <PlannerForm
        onSubmit={() => {
          submit();
          showPlan();
        }}
      />

      <div id="plan" className="scroll-mt-24">
        {plan && submitted ? (
          <PlanView plan={plan} travelCase={submitted} />
        ) : (
          <p className="no-print rounded-3xl border border-dashed border-line/50 p-8 text-center text-muted">
            Add at least one destination and choose Build plan, or pick an example above.
          </p>
        )}
      </div>
    </div>
  );
}
