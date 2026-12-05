import { Heart, Star } from "lucide-react";
import Link from "next/link";

import { LogoMark } from "@/components/brand/Logo";
import { CLINICIAN_NOTICE, SITE } from "@/lib/config/site";

import { GithubMark } from "./GithubMark";

const external = { target: "_blank", rel: "noreferrer" } as const;

export function Footer() {
  return (
    <footer className="no-print relative mt-24 overflow-hidden bg-navy-deep text-on-navy">
      <div aria-hidden className="dot-layer absolute inset-0 text-on-navy/[0.07]" />
      <div className="container-page relative grid gap-10 py-14 md:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <LogoMark className="size-10" />
            <span className="font-display text-xl font-extrabold">
              TravelMed<span className="text-sun">Signpost</span>
            </span>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-on-navy/75">
            A pre-travel consultation planner for travel clinics, primary care and pharmacists.
            Cited rules from public CDC and FDA content. Designed to collect no personal
            identifiers; AI requests go only to the provider you choose with your own key. Not
            affiliated with or endorsed by CDC.
          </p>
          <p className="mt-4 max-w-md rounded-2xl border border-on-navy/15 px-4 py-3 text-sm text-on-navy/85">
            {CLINICIAN_NOTICE}
          </p>
        </div>

        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
            <li>
              <a
                href={SITE.repoUrl}
                {...external}
                className="inline-flex items-center gap-2 text-on-navy/85 no-underline hover:text-sun"
              >
                <GithubMark /> GitHub
              </a>
            </li>
            <li>
              <a
                href={SITE.repoUrl}
                {...external}
                className="inline-flex items-center gap-2 text-on-navy/85 no-underline hover:text-sun"
              >
                <Star aria-hidden className="size-4" /> Star on GitHub
              </a>
            </li>
            <li>
              <a
                href={SITE.newIssueUrl}
                {...external}
                className="text-on-navy/85 no-underline hover:text-sun"
              >
                Report an issue
              </a>
            </li>
            <li>
              <Link href="/privacy" className="text-on-navy/85 no-underline hover:text-sun">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-on-navy/85 no-underline hover:text-sun">
                Terms
              </Link>
            </li>
            <li>
              <Link
                href="/support"
                className="inline-flex items-center gap-2 text-on-navy/85 no-underline hover:text-sun"
              >
                <Heart aria-hidden className="size-4" /> Support
              </Link>
            </li>
            <li>
              <Link href="/coverage" className="text-on-navy/85 no-underline hover:text-sun">
                Coverage and data dates
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="relative border-t border-on-navy/10">
        <p className="container-page py-5 text-sm text-on-navy/70">
          Developed by <span className="font-semibold text-on-navy">{SITE.developer}</span> · Open
          source · MIT
        </p>
      </div>
    </footer>
  );
}
