"use client";

import { ShieldAlert, X } from "lucide-react";
import { useSyncExternalStore } from "react";

export const NOTICE_KEY = "travelmedsignpost.noticeAccepted.v1";

const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function readAccepted(): boolean {
  try {
    return localStorage.getItem(NOTICE_KEY) === "1";
  } catch {
    return true;
  }
}

/**
 * First-visit notice: who the app is for and what it is not. Dismissed once per browser
 * (remembered in localStorage; no other data is stored with it).
 */
export function FirstVisitNotice() {
  // Server render and first paint assume "accepted" so the banner never flashes for returning users.
  const accepted = useSyncExternalStore(subscribe, readAccepted, () => true);
  if (accepted) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(NOTICE_KEY, "1");
    } catch {
      // Storage blocked: the notice will show again next visit.
    }
    listeners.forEach((l) => l());
  };

  return (
    <div
      role="region"
      aria-label="Important notice"
      className="no-print fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-3xl border border-line/30 bg-surface p-4 text-ink shadow-lift sm:p-5"
      data-testid="first-visit-notice"
    >
      <div className="flex items-start gap-3">
        <ShieldAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-sun" />
        <div className="min-w-0 flex-1 text-sm leading-relaxed">
          <p className="font-display text-base font-bold">For clinicians: decision support only</p>
          <p className="mt-1 text-ink/85">
            TravelMedSignpost summarises and cites free online CDC and drug-label content. Review
            every plan before use, check current CDC Travel Health Notices, and do not enter names,
            dates of birth or record numbers. Not medical advice. Not affiliated with CDC.
          </p>
          <button
            type="button"
            className="btn-primary mt-3 btn-sm"
            onClick={dismiss}
            data-testid="notice-accept"
          >
            I understand
          </button>
        </div>
        <button
          type="button"
          className="btn-ghost shrink-0 btn-sm"
          onClick={dismiss}
          aria-label="Dismiss notice"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
    </div>
  );
}
