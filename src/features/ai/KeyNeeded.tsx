import { ArrowRight, KeyRound } from "lucide-react";
import Link from "next/link";

/**
 * Shown only while the active provider has no key. The plan itself never needs one; only the
 * optional AI explanation and handout rewording do. A coral card with one action.
 */
export function KeyNeededCard() {
  return (
    <div
      role="note"
      aria-labelledby="key-needed-title"
      data-testid="key-needed"
      className="rounded-3xl bg-sun p-5 text-sun-ink shadow-coral motion-safe:animate-nudge sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-navy-deep text-sun shadow-soft">
            <KeyRound aria-hidden className="size-6" />
          </span>
          <div className="min-w-0">
            <h3 id="key-needed-title" className="text-xl text-sun-ink sm:text-2xl">
              Optional: add your AI key
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed font-medium text-sun-ink">
              The AI explanation and plainer handout need your own key. The plan, citations, note,
              print and handout all work without one. Keys are encrypted on this device and sent
              only to the provider you pick.
            </p>
          </div>
        </div>
        <Link
          href="/settings"
          className="btn w-full shrink-0 bg-navy-deep btn-lg text-on-navy shadow-coral hover:bg-navy focus-visible:outline-navy-deep sm:w-auto"
          data-testid="add-key"
        >
          <KeyRound aria-hidden className="size-5" /> Add key
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </div>
  );
}

/** Small header badge so the missing key is visible even when the card is scrolled away. */
export function KeyNeededBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-pop px-2.5 py-1 text-xs font-extrabold text-navy-deep shadow-[2px_2px_0_0_var(--color-sun)]">
      <KeyRound aria-hidden className="size-3.5" /> Key needed
    </span>
  );
}

/** Says why the run button is disabled; the button points here with aria-describedby. */
export function KeyNeededHint({ id }: { id: string }) {
  return (
    <p id={id} className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
      <KeyRound aria-hidden className="size-4 text-pop-ink" />
      <Link href="/settings" className="font-bold underline underline-offset-2">
        Add an AI key first
      </Link>
    </p>
  );
}
