import type { Metadata } from "next";

import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { PlannerPage } from "@/features/planner/PlannerPage";

export const metadata: Metadata = {
  title: "Plan a consult",
  description:
    "Enter the itinerary and patient factors to get cited vaccines with start-by dates, malaria prevention, interactions and advice.",
  alternates: { canonical: "/plan" },
};

export default function PlanPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Planner"
        title="Plan a pre-travel consult"
        lead="No names, dates of birth or record numbers. The plan is built by cited rules in your browser; review every line before use."
      />
      <PlannerPage />
    </PageShell>
  );
}
