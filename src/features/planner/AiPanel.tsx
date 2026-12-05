"use client";

import { Bot, Square, Wand2 } from "lucide-react";
import { useCallback, useState } from "react";

import { HandoutBlocks } from "@/components/ui/HandoutBlocks";
import { Notice } from "@/components/ui/Notice";
import { Segmented } from "@/components/ui/Segmented";
import { KeyNeededCard } from "@/features/ai/KeyNeeded";
import { StreamOutput } from "@/features/ai/StreamOutput";
import { IDLE_RUN, useAiRunner, type AiRun } from "@/features/ai/useAiRunner";
import { useIsClient } from "@/hooks/useIsClient";
import {
  aiPayload,
  explainMessages,
  explainSystemPrompt,
  findUnplannedTerms,
  handoutMessages,
  handoutSystemPrompt,
  type AiMode,
} from "@/lib/ai/prompts";
import { PROVIDER_META } from "@/lib/ai/registry";
import { CLINICIAN_NOTICE } from "@/lib/config/site";
import type { DrugId, Plan, TravelCase } from "@/lib/engine/types";
import { selectIsProviderReady, useSettingsStore } from "@/stores/settingsStore";

/**
 * Optional BYOK layer: explains the plan to the clinician, or rewrites the traveler handout
 * more plainly. It only ever sees the structured case and the engine's results, and its reply
 * is checked for vaccines or medicines the plan does not contain.
 */
export function AiPanel({
  travelCase,
  plan,
  chosen,
  handout,
}: {
  travelCase: TravelCase;
  plan: Plan;
  chosen: DrugId | null;
  handout: string;
}) {
  const isClient = useIsClient();
  const ready = useSettingsStore(selectIsProviderReady);
  const keysLoaded = useSettingsStore((s) => s.keysLoaded);
  const provider = useSettingsStore((s) => s.activeProvider);
  const model = useSettingsStore((s) => s.providers[s.activeProvider].model);
  const [mode, setMode] = useState<AiMode>("explain");
  const [run, setRun] = useState<AiRun>(IDLE_RUN);
  const { run: start, cancel } = useAiRunner();
  const update = useCallback((patch: Partial<AiRun>) => setRun((r) => ({ ...r, ...patch })), []);

  const go = () => {
    if (mode === "explain") {
      void start({
        system: explainSystemPrompt(),
        messages: explainMessages(travelCase, plan, chosen),
        sourceText: JSON.stringify(aiPayload(travelCase, plan, chosen)),
        update,
      });
    } else {
      void start({
        system: handoutSystemPrompt(),
        messages: handoutMessages(handout, travelCase, plan, chosen),
        sourceText: handout,
        update,
      });
    }
  };

  const busy = run.status === "connecting" || run.status === "streaming";
  const unplanned = run.status === "done" ? findUnplannedTerms(run.text, run.sourceText, plan) : [];

  return (
    <section
      aria-labelledby="ai-title"
      className="card space-y-4 p-5 sm:p-6"
      data-testid="ai-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="ai-title" className="flex items-center gap-2 font-display text-2xl font-extrabold">
          <Bot aria-hidden className="size-6 text-primary" /> AI explanation (optional)
        </h3>
        <Segmented
          label="AI task"
          size="sm"
          value={mode}
          onChange={(m) => {
            setMode(m);
            setRun(IDLE_RUN);
          }}
          options={[
            { value: "explain", label: "Explain to me" },
            { value: "handout", label: "Plainer handout" },
          ]}
        />
      </div>
      <p className="text-sm text-muted">
        Sends only the structured, de-identified case and the rule results (no region notes) to the
        provider you chose. The AI cannot change the plan; its reply is checked for any vaccine or
        medicine the plan does not contain.
      </p>

      {isClient && keysLoaded && !ready ? (
        <KeyNeededCard />
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="btn-primary"
            onClick={go}
            disabled={busy || !isClient}
            data-testid="ai-run"
          >
            <Wand2 aria-hidden className="size-4" />
            {mode === "explain" ? "Explain this plan" : "Rewrite handout more plainly"}
          </button>
          {busy && (
            <button type="button" className="btn-ghost btn-sm" onClick={cancel}>
              <Square aria-hidden className="size-4" /> Stop
            </button>
          )}
          <span className="text-xs text-muted">
            {PROVIDER_META[provider].label} · <span className="font-mono">{model}</span>
          </span>
        </div>
      )}

      <div aria-live="polite" className="space-y-3">
        {(run.status === "connecting" || run.status === "streaming") && (
          <StreamOutput status={run.status} text={run.text} />
        )}
        {run.status === "error" && run.error && (
          <Notice tone="danger" title={run.error.message}>
            {run.error.hint}
          </Notice>
        )}
        {run.status === "done" && (
          <>
            {unplanned.length > 0 && (
              <Notice
                tone="danger"
                title="The AI mentioned items that are not in this plan"
                role="alert"
              >
                It named: {unplanned.join(", ")}. Do not use those parts; the rules engine did not
                output them.
              </Notice>
            )}
            <div
              className="rounded-2xl border border-primary/25 bg-surface p-5"
              data-testid="ai-output"
            >
              <HandoutBlocks text={run.text} />
            </div>
            <p className="text-xs font-semibold text-muted">{CLINICIAN_NOTICE}</p>
          </>
        )}
      </div>
    </section>
  );
}
