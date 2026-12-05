import { SOURCES } from "@/data/sources";

import { formatDate } from "./dates";
import type { DrugId, Plan } from "./types";

/**
 * Plain-language traveler handout in the shared block syntax ("# ", "## ", "- "), so the same
 * text renders on screen, prints, and can be sent for an optional plain-language rewrite.
 * Built only from the plan: it never names a vaccine or medicine the engine did not output.
 */
export function planToHandout(plan: Plan, chosen: DrugId | null): string {
  const L: string[] = [];
  const places = plan.destinations.map((d) => d.name).join(", ");
  L.push(`# Your travel health plan: ${places}`);
  L.push("");
  L.push(
    `You leave on ${formatDate(plan.departureDate)} and come back on ${formatDate(plan.returnDate)}. Your clinician made this plan with you. Keep it with your travel papers.`,
  );
  L.push("");

  const todo = plan.vaccines.filter(
    (v) =>
      !v.alreadyHad && (v.tier === "required" || v.tier === "recommended" || v.tier === "consider"),
  );
  L.push("## Vaccines");
  if (todo.length === 0)
    L.push("- Your clinician did not find extra travel vaccines for this trip.");
  for (const v of todo) {
    // The first schedule is the main option; later ones are alternatives for the clinician.
    const main = v.schedules[0];
    const when = main?.startBy
      ? ` Start by ${formatDate(main.startBy)}.`
      : main
        ? " Get it as soon as you can."
        : "";
    const lead =
      v.tier === "required"
        ? "Needed to enter the country:"
        : v.tier === "recommended"
          ? "Recommended:"
          : "Talk with your clinician about:";
    L.push(`- ${lead} ${v.name}.${when}`);
    if (v.id === "yellowFever")
      L.push(
        "- Bring your yellow vaccine certificate (ICVP) with you. Entry rules can change, so check with the embassy before you go.",
      );
  }
  L.push("- Make sure your routine vaccines are up to date.");
  L.push("");

  const anyMalaria = plan.malaria.some((m) => m.hasRisk);
  L.push("## Malaria");
  if (!anyMalaria) {
    L.push("- CDC does not list malaria prevention medicine for these places.");
  } else {
    L.push(
      "- Malaria is spread by mosquito bites in parts of your trip. It can be deadly, but it can be prevented.",
    );
    const opt = chosen
      ? plan.malaria
          .flatMap((m) => m.areas.flatMap((a) => a.options))
          .find((o) => o.drug === chosen)
      : undefined;
    if (opt) {
      L.push(`- Your medicine: ${opt.name}.`);
      L.push(`- Start: ${formatDate(opt.startDate)}. ${opt.startText}.`);
      L.push(`- Keep taking it until ${formatDate(opt.stopDate)}. ${opt.stopText}.`);
      L.push("- Do not stop early, even if you feel well.");
    } else {
      L.push(
        "- Your clinician will tell you if you need a medicine, and when to start and stop it.",
      );
    }
    L.push(
      "- If you get a fever during or after your trip, get medical care right away and say where you traveled.",
    );
  }
  L.push("");

  for (const a of plan.advice) {
    L.push(`## ${a.title}`);
    for (const line of a.traveler) L.push(`- ${line}`);
    L.push("");
  }
  L.push("## More information");
  L.push(`- CDC Travel Health Notices: ${SOURCES["cdc-notices"].url}`);
  for (const d of plan.destinations) L.push(`- CDC page for ${d.name}: ${d.cdcUrl}`);
  L.push("");
  L.push(
    `This handout is based on public CDC information checked on ${formatDate(plan.dataVerifiedOn)}. It is not from CDC. Ask your clinician if anything is unclear.`,
  );
  return L.join("\n");
}
