import type { Metadata } from "next";

import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { CLINICIAN_NOTICE, SITE } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "Terms of use for TravelMedSignpost, an open-source pre-travel consultation planner for clinicians.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <PageShell>
      <PageHeader eyebrow="Terms" title="Terms of use" lead={CLINICIAN_NOTICE} />
      <div className="container-page py-14">
        <article className="prose-page">
          <h2>What {SITE.name} does</h2>
          <p>
            {SITE.name} helps clinicians plan pre-travel consultations by applying rules summarised
            from free online CDC content and FDA drug labels to the trip and patient factors they
            enter. It is decision support for health professionals. It does not provide medical
            advice, is not a medical device, and is not affiliated with or endorsed by CDC.
          </p>

          <h2>Your responsibilities</h2>
          <ul>
            <li>
              Review every plan, note, handout and AI explanation against the cited sources and your
              own clinical judgment before acting on it or giving it to a traveler.
            </li>
            <li>
              Check current CDC Travel Health Notices for every destination. Outbreaks, notices and
              yellow fever entry requirements can change after the data date shown in the app.
            </li>
            <li>
              The interaction table is curated, not exhaustive. Check the full product label or an
              interaction resource for anything not listed.
            </li>
            <li>
              Do not enter names, dates of birth, record numbers or other identifiers. Use the
              optional AI only if your organisation permits it.
            </li>
            <li>
              Your use of an AI provider is governed by your agreement with that provider, including
              any costs for API usage.
            </li>
          </ul>

          <h2>Open source licence</h2>
          <p>
            The software is released under the MIT License and provided “as is”, without warranty of
            any kind. In no event shall the authors be liable for any claim, damages or other
            liability arising from its use. See the{" "}
            <a href={`${SITE.repoUrl}/blob/main/LICENSE`} target="_blank" rel="noreferrer">
              LICENSE
            </a>{" "}
            file.
          </p>

          <h2>Changes</h2>
          <p>
            These terms may change as the project evolves. Changes are recorded in the repository.
          </p>
          <p className="text-sm text-muted">Last updated 5 December 2026.</p>
        </article>
      </div>
    </PageShell>
  );
}
