import Link from "next/link";

import { PageShell } from "@/components/layout/PageShell";

export default function NotFound() {
  return (
    <PageShell>
      <section className="relative overflow-hidden">
        <div aria-hidden className="dot-layer absolute inset-0 text-line/30" />
        <div className="container-page relative flex flex-col items-center py-24 text-center sm:py-32">
          <p className="font-mono text-7xl font-bold text-primary sm:text-8xl">
            4<span className="text-pop">0</span>4
          </p>
          <h1 className="mt-6 text-3xl sm:text-4xl">
            Off the <span className="squiggle">map</span>
          </h1>
          <p className="mt-3 max-w-md text-muted">
            No signpost points here. The page may have moved, or the link has a typo.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn-primary">
              Go home
            </Link>
            <Link href="/plan" className="btn-outline">
              Open the planner
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
